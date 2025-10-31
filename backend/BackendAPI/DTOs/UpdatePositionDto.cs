using System.ComponentModel.DataAnnotations;

namespace BackendAPI.DTOs
{
    public class UpdatePositionDto
    {
        [Required]
        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }

        public int? ParentId { get; set; }
    }
}
