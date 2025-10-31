using BackendAPI.DTOs;
using BackendAPI.Services;
using Microsoft.AspNetCore.Mvc;

namespace BackendAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PositionsController : ControllerBase
    {
        private readonly PositionService _positionService;

        public PositionsController(PositionService positionService)
        {
            _positionService = positionService;
        }

        // Insert new employee position/role
        [HttpPost]
        public async Task<ActionResult<PositionReadDto>> CreatePosition([FromBody] CreatePositionDto dto)
        {
            try
            {
                var createdPosition = await _positionService.CreatePositionAsync(dto);
                return CreatedAtAction(nameof(GetPositionById), new { id = createdPosition.Id }, createdPosition);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error creating position: {ex.Message}");
                return StatusCode(500, "An unexpected error occurred while creating the position.");
            }
        }


        // Update previously saved position/role
        [HttpPut("{id}")]
        public async Task<ActionResult<PositionReadDto>> UpdatePosition(int id, [FromBody] UpdatePositionDto dto)
        {
            try
            {
                var result = await _positionService.UpdatePositionAsync(id, dto);
                if (result == null) return NotFound();
                return Ok(result);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(ex.Message);
            }
        }



        //get possition structure according to hierarchy
        [HttpGet("tree")]
        public async Task<ActionResult<List<PositionReadDto>>> GetTree()
        {
            try
            {
                var result = await _positionService.GetHierarchyAsync();
                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error creating position: {ex.Message}");
                return StatusCode(500, "An unexpected error occurred while creating the position.");
            }
        }



        // Get single position/role detail
        [HttpGet("{id}")]
        public async Task<ActionResult<PositionReadDto>> GetPositionById(int id)
        {
            try
            {

                var position = await _positionService.GetPositionByIdAsync(id);
                if (position == null) return NotFound();
                return Ok(position);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error retrieving position: {ex.Message}");
                return StatusCode(500, "An unexpected error occurred while retrieving the position.");
            }
        }


        // Get all position/role structure
        [HttpGet]
        public async Task<ActionResult<List<PositionReadDto>>> GetHierarchy()
        {
            try
            {
                var result = await _positionService.GetAllPositionsFlatAsync();
                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error retrieving positions: {ex.Message}");
                return StatusCode(500, "An unexpected error occurred while retrieving positions.");
            }
        }


        //Get all children of a specific position/role
        [HttpGet("{id}/children")]
        public async Task<ActionResult<List<PositionReadDto>>> GetChildren(int id)
        {
            try
            {
                var result = await _positionService.GetChildrenAsync(id);
                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error retrieving children positions: {ex.Message}");
                return StatusCode(500, "An unexpected error occurred while retrieving children positions.");
            }
        }


        // Remove position/role based on hierarchy
        [HttpDelete("{id}")]
        public async Task<ActionResult> DeletePosition(int id)
        {
            try
            {
                var deleted = await _positionService.DeletePositionAsync(id);
                if (!deleted) return NotFound();
                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error deleting position: {ex.Message}");
                return StatusCode(500, "An unexpected error occurred while deleting the position.");
            }
        }

    }
}
