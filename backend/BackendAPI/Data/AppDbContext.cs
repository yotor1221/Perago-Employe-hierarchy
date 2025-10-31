using Microsoft.EntityFrameworkCore;
using BackendAPI.Models;

namespace BackendAPI.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Position> Positions { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Map table explicitly to public."Positions"
            modelBuilder.Entity<Position>(entity =>
            {
                entity.ToTable("Positions", "public");

                entity.HasKey(e => e.Id);
                entity.HasOne(p => p.Parent)
                      .WithMany(p => p.Children)
                      .HasForeignKey(p => p.ParentId)
                      .OnDelete(DeleteBehavior.CASCADE);
            });
        }
    }
}
