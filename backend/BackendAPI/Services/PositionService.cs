using AutoMapper;
using BackendAPI.Data;
using BackendAPI.DTOs;
using BackendAPI.Models;
using Microsoft.EntityFrameworkCore;
namespace BackendAPI.Services
{
    public class PositionService
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public PositionService(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        // Insert new employee position/role
        public virtual async Task<PositionReadDto> CreatePositionAsync(CreatePositionDto dto)
        {
            if (dto == null) throw new ArgumentNullException(nameof(dto));

            var name = dto.Name?.Trim();
            if (string.IsNullOrEmpty(name))
                throw new InvalidOperationException("Position name is required.");

            var isCeo = string.Equals(name, "ceo", StringComparison.OrdinalIgnoreCase);

            // Only CEO can have null ParentId
            if (!isCeo && !dto.ParentId.HasValue)
                throw new InvalidOperationException("Only the CEO can have a null ParentId. Non-CEO positions must specify a parent.");

            // If creating a non-CEO, ensure a CEO exists before allowing creation
            if (!isCeo)
            {
                var ceoExists = await _context.Positions.AnyAsync(p => p.Name.ToLower() == "ceo" && p.ParentId == null);
                if (!ceoExists)
                    throw new InvalidOperationException("A CEO must be created before adding other positions.");

                // Ensure parent exists
                var parent = await _context.Positions.AnyAsync(dto.ParentId!.Value);
                if (parent == null)
                    throw new InvalidOperationException("Parent position does not exist.");
            }

            // If creating CEO, ensure there is no existing CEO
            if (isCeo)
            {
                var existingCeo = await _context.Positions.AnyAsync(p => p.Name.ToLower() == "ceo" && p.ParentId == null);
                if (existingCeo)
                    throw new InvalidOperationException("A CEO already exists. Only one CEO is allowed.");
            }

            var position = _mapper.Map<Position>(dto);

            _context.Positions.Add(position);
            await _context.SaveChangesAsync();

            return _mapper.Map<PositionReadDto>(position);
        }


        // pdate position/role
        public virtual async Task<PositionReadDto?> UpdatePositionAsync(int id, UpdatePositionDto dto)
        {
            var position = await _context.Positions.FindAsync(id);
            if (position == null) return null;
            if (dto == null) throw new ArgumentNullException(nameof(dto));

            var name = dto.Name?.Trim();
            var isCeoName = !string.IsNullOrEmpty(name) && string.Equals(name, "ceo", StringComparison.OrdinalIgnoreCase);

            //  Prevent editing the CEO (name, description, or parent)
            var isCurrentlyCeo = string.Equals(position.Name, "ceo", StringComparison.OrdinalIgnoreCase) && position.ParentId == null;
            if (isCurrentlyCeo)
            {
                throw new InvalidOperationException("Editing the CEO position is not allowed.");
            }

            // Prevent self-parenting (id == parentId)
            if (dto.ParentId.HasValue && dto.ParentId.Value == id)
            {
                throw new InvalidOperationException("A position cannot report to itself.");
            }

            // only ceo can have no parent
            if (!dto.ParentId.HasValue && !isCeoName)
                throw new InvalidOperationException("Only the CEO can have a null ParentId. Non-CEO positions must have a parent.");

            //  Ensure only one CEO exists
            if (isCeoName)
            {
                var otherCeoExists = await _context.Positions
                    .AnyAsync(p => p.Id != id && p.Name.ToLower() == "ceo" && p.ParentId == null);
                if (otherCeoExists)
                    throw new InvalidOperationException("Another CEO already exists. Only one CEO is allowed.");
            }

            //  Ensure parent exists if provided
            if (dto.ParentId.HasValue)
            {
                var parent = await _context.Positions.FindAsync(dto.ParentId.Value);
                if (parent == null)
                    throw new InvalidOperationException("Parent position does not exist.");
            }

            //Ensure a CEO exists in the company
            var ceoExistsNow = await _context.Positions
                .AnyAsync(p => p.Name.ToLower() == "ceo" && p.ParentId == null && p.Id != id);
            var currentlyIsCeo = string.Equals(position.Name, "ceo", StringComparison.OrdinalIgnoreCase) && position.ParentId == null;
            if (!ceoExistsNow && !currentlyIsCeo && !isCeoName)
            {
                throw new InvalidOperationException("A CEO must exist in the company. Create the CEO before altering other positions.");
            }

            // Apply mapping
            _mapper.Map(dto, position);

            _context.Positions.Update(position);
            await _context.SaveChangesAsync();

            return _mapper.Map<PositionReadDto>(position);
        }


        //Get single position/role detail
        public virtual async Task<PositionReadDto?> GetPositionByIdAsync(int id)
        {
            var position = await _context.Positions
                .Include(p => p.Children)
                .FirstOrDefaultAsync(p => p.Id == id);

            return position == null ? null : _mapper.Map<PositionReadDto>(position);
        }


        // Get all position/role structure according to hierarchy
        public virtual async Task<List<PositionReadDto>> GetHierarchyAsync()
        {
            var allPositions = await _context.Positions
                .ToListAsync();

            var rootPositions = allPositions.Where(p => p.ParentId == null).ToList();

            return _mapper.Map<List<PositionReadDto>>(BuildHierarchy(rootPositions, allPositions));
        }


        // to get the tree as a flat 
        public async Task<List<PositionReadDto>> GetAllPositionsFlatAsync()
        {
            // Query all positions directly from the database
            var positions = await _context.Positions
                .Select(p => new PositionReadDto
                {
                    Id = p.Id,
                    Name = p.Name,
                    Description = p.Description,
                    ParentId = p.ParentId
                })
                .ToListAsync();

            return positions;
        }


        // Get all children of a specific position/role

        public virtual async Task<List<PositionReadDto>> GetChildrenAsync(int parentId)
        {
            var children = await _context.Positions
                .Where(p => p.ParentId == parentId)
                .Include(p => p.Children)
                .ToListAsync();

            return _mapper.Map<List<PositionReadDto>>(children);
        }



        // Remove position/role based on hierarchy
        public virtual async Task<bool> DeletePositionAsync(int id)
        {
            //Find the position to be deleted (the root of the deletion subtree)
            var positionToDelete = await _context.Positions.FindAsync(id);
            if (positionToDelete == null) return false;

            await using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                // Collect IDs of the position itself and all its hierarchical descendants 
                List<int> allIdsToDelete = await GetAllSubordinateIdsIncludingSelfAsync(id);


                // Retrieve all positions that match the collected IDs
                var positionsToRemove = await _context.Positions
                    .Where(p => allIdsToDelete.Contains(p.Id))
                    .ToListAsync();

                // Remove all collected positions
                _context.Positions.RemoveRange(positionsToRemove);
                await _context.SaveChangesAsync();

                await transaction.CommitAsync();

                // reset if the the db is empty
                await ResetIdentityIfEmptyAsync();

                return true;
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                Console.WriteLine($"Error during position deletion: {ex.Message}");
                throw;
            }
        }


        // Collects the given parentId AND all its descendants
        private async Task<List<int>> GetAllSubordinateIdsIncludingSelfAsync(int currentPositionId)
        {
            var ids = new List<int>();
            ids.Add(currentPositionId);

            // Find direct children of the current position
            var directChildrenIds = await _context.Positions
                .Where(p => p.ParentId == currentPositionId)
                .Select(p => p.Id)
                .ToListAsync();

            // Recursively add children's descendants
            foreach (var childId in directChildrenIds)
            {
                ids.AddRange(await GetAllSubordinateIdsIncludingSelfAsync(childId));
            }

            return ids;
        }

        // to reset the db when empty
        private async Task ResetIdentityIfEmptyAsync()
        {
            var anyPositions = await _context.Positions.AnyAsync();
            if (!anyPositions)
            {
                // to make the identity sequence restart from 1
                await _context.Database.ExecuteSqlRawAsync(@$"ALTER SEQUENCE public.""Positions_Id_seq"" RESTART WITH 1;");
            }
            else
            {
                Console.WriteLine("ℹ Table not empty — identity sequence remains unchanged.");
            }
        }

        // helper for building a tree
        private List<Position> BuildHierarchy(List<Position> roots, List<Position> all)
        {
            foreach (var root in roots)
            {
                root.Children = all.Where(p => p.ParentId == root.Id).ToList();
                BuildHierarchy(root.Children.ToList(), all);
            }
            return roots;
        }


    }



}