using System.Collections.Generic;

namespace BackendAPI.DTOs
{
    public class PositionReadDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }

        public int? ParentId { get; set; }
        

        public List<PositionReadDto>? Children { get; set; } = [];
    }
}
