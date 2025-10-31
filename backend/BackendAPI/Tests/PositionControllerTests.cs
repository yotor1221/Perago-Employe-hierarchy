// using Xunit;
// using Moq;
// using BackendAPI.Controllers;
// using BackendAPI.Services;
// using BackendAPI.DTOs;
// using Microsoft.AspNetCore.Mvc;
// using System.Threading.Tasks;
// using System.Collections.Generic;

// namespace BackendAPI.Tests
// {
//     public class PositionsControllerTests
//     {
//         private readonly Mock<PositionService> _mockService;
//         private readonly PositionsController _controller;

//         public PositionsControllerTests()
//         {
// #pragma warning disable CS8625 // Cannot convert null literal to non-nullable reference type.
//             _mockService = new Mock<PositionService>(null, null);
// #pragma warning restore CS8625 // Cannot convert null literal to non-nullable reference type.
//             _controller = new PositionsController(_mockService.Object);
//         }

//         [Fact]
//         public async Task CreatePosition_ReturnsCreatedPosition()
//         {
//             var dto = new CreatePositionDto { Name = "CEO", Description = "Chief Executive Officer", ParentId = null };
//             var readDto = new PositionReadDto { Id = 1, Name = "CEO", Description = "Chief Executive Officer", ParentId = null };

//             _mockService.Setup(s => s.CreatePositionAsync(dto)).ReturnsAsync(readDto);

//             var result = await _controller.CreatePosition(dto);
//             var actionResult = Assert.IsType<CreatedAtActionResult>(result.Result);
//             var returnValue = Assert.IsType<PositionReadDto>(actionResult.Value);
//             Assert.Equal("CEO", returnValue.Name);
//         }

//         [Fact]
//         public async Task UpdatePosition_ReturnsUpdatedPosition_WhenExists()
//         {
//             int id = 1;
//             var dto = new UpdatePositionDto { Name = "CEO", Description = "Updated CEO", ParentId = null };
//             var readDto = new PositionReadDto { Id = id, Name = "CEO", Description = "Updated CEO", ParentId = null };

//             _mockService.Setup(s => s.UpdatePositionAsync(id, dto)).ReturnsAsync(readDto);

//             var result = await _controller.UpdatePosition(id, dto);
//             var okResult = Assert.IsType<OkObjectResult>(result.Result);
//             var returnValue = Assert.IsType<PositionReadDto>(okResult.Value);
//             Assert.Equal("Updated CEO", returnValue.Description);
//         }

//         [Fact]
//         public async Task UpdatePosition_ReturnsNotFound_WhenDoesNotExist()
//         {
//             int id = 99;
//             var dto = new UpdatePositionDto { Name = "NonExistent", Description = "Does not exist", ParentId = null };

//             _mockService.Setup(s => s.UpdatePositionAsync(id, dto)).ReturnsAsync((PositionReadDto?)null);

//             var result = await _controller.UpdatePosition(id, dto);
//             Assert.IsType<NotFoundResult>(result.Result);
//         }

//         [Fact]
//         public async Task GetPositionById_ReturnsPosition_WhenExists()
//         {
//             int id = 1;
//             var readDto = new PositionReadDto { Id = id, Name = "CEO", Description = "Chief Executive Officer", ParentId = null };

//             _mockService.Setup(s => s.GetPositionByIdAsync(id)).ReturnsAsync(readDto);

//             var result = await _controller.GetPositionById(id);
//             var okResult = Assert.IsType<OkObjectResult>(result.Result);
//             var returnValue = Assert.IsType<PositionReadDto>(okResult.Value);
//             Assert.Equal("CEO", returnValue.Name);
//         }

//         [Fact]
//         public async Task GetPositionById_ReturnsNotFound_WhenDoesNotExist()
//         {
//             int id = 99;
//             _mockService.Setup(s => s.GetPositionByIdAsync(id)).ReturnsAsync((PositionReadDto?)null);

//             var result = await _controller.GetPositionById(id);
//             Assert.IsType<NotFoundResult>(result.Result);
//         }

//         [Fact]
//         public async Task GetHierarchy_ReturnsListOfPositions()
//         {
//             var positions = new List<PositionReadDto>
//             {
//                 new PositionReadDto { Id = 1, Name = "CEO", Description = "Chief Executive Officer", ParentId = null }
//             };
//             _mockService.Setup(s => s.GetHierarchyAsync()).ReturnsAsync(positions);

//             var result = await _controller.GetHierarchy();
//             var okResult = Assert.IsType<OkObjectResult>(result.Result);
//             var returnValue = Assert.IsType<List<PositionReadDto>>(okResult.Value);
//             Assert.Single(returnValue);
//         }

//         [Fact]
//         public async Task GetChildren_ReturnsListOfChildren()
//         {
//             int parentId = 1;
//             var children = new List<PositionReadDto>
//             {
//                 new PositionReadDto { Id = 2, Name = "CTO", Description = "Chief Technology Officer", ParentId = parentId }
//             };
//             _mockService.Setup(s => s.GetChildrenAsync(parentId)).ReturnsAsync(children);

//             var result = await _controller.GetChildren(parentId);
//             var okResult = Assert.IsType<OkObjectResult>(result.Result);
//             var returnValue = Assert.IsType<List<PositionReadDto>>(okResult.Value);
//             Assert.Single(returnValue);
//         }

//         [Fact]
//         public async Task DeletePosition_ReturnsNoContent_WhenDeleted()
//         {
//             int id = 1;
//             _mockService.Setup(s => s.DeletePositionAsync(id)).ReturnsAsync(true);

//             var result = await _controller.DeletePosition(id);
//             Assert.IsType<NoContentResult>(result);
//         }

//         [Fact]
//         public async Task DeletePosition_ReturnsNotFound_WhenDoesNotExist()
//         {
//             int id = 99;
//             _mockService.Setup(s => s.DeletePositionAsync(id)).ReturnsAsync(false);

//             var result = await _controller.DeletePosition(id);
//             Assert.IsType<NotFoundResult>(result);
//         }

//         [Fact]
//         public async Task DeletePosition_ReturnsBadRequest_WhenHasChildren()
//         {
//             int id = 1;
//             _mockService.Setup(s => s.DeletePositionAsync(id)).ThrowsAsync(new System.InvalidOperationException("Cannot delete a position that has sub-positions."));

//             var result = await _controller.DeletePosition(id);
//             var badRequest = Assert.IsType<BadRequestObjectResult>(result);
//             var message = badRequest.Value as dynamic;
// #pragma warning disable CS8602 // Dereference of a possibly null reference.
//             Assert.Equal("Cannot delete a position that has sub-positions.", message.message);
// #pragma warning restore CS8602 // Dereference of a possibly null reference.
//         }
//     }
// }

using BackendAPI.DTOs;
using Microsoft.AspNetCore.Mvc;
using Npgsql; // Make sure you have Npgsql package installed

[ApiController]
[Route("api/[controller]")]
public class TestController : ControllerBase
{
    private readonly IConfiguration _config;

    public TestController(IConfiguration config)
    {
        _config = config;
    }

    [HttpGet("positions")]
    public async Task<IActionResult> GetPositions()
    {
        var connStr = _config.GetConnectionString("DefaultConnection");
        await using var conn = new NpgsqlConnection(connStr);
        await conn.OpenAsync();

        var cmd = new NpgsqlCommand(@"SELECT * FROM public.""Positions""", conn);
        await using var reader = await cmd.ExecuteReaderAsync();

        var list = new List<object>();
        while (await reader.ReadAsync())
        {
            list.Add(new
            {
                Id = reader["Id"],
                Name = reader["Name"],
                Description = reader["Description"],
                ParentId = reader["ParentId"]
            });
        }

        return Ok(list);
    }
}
