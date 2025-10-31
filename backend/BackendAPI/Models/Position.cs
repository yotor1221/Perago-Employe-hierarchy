using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace BackendAPI.Models
{
    [Table("Positions", Schema = "public")]
    public class Position
    {
        [Key]
        [Column("Id")]
        public int Id { get; set; }

        [Column("Name", TypeName = "TEXT")]
        public string Name { get; set; } = string.Empty;

        [Column("Description", TypeName = "TEXT")]
        public string? Description { get; set; }

        [Column("ParentId")]
        public int? ParentId { get; set; }

        [ForeignKey("ParentId")]
        public Position? Parent { get; set; }

        public ICollection<Position> Children { get; set; } = new List<Position>();
    }
}
