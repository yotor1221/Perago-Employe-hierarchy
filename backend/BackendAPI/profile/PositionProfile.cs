using AutoMapper;
using BackendAPI.DTOs;
using BackendAPI.Models;

namespace BackendAPI.profile
{
    public class PositionProfile : Profile
    {
        public PositionProfile()
        {
            // Mapping configurations for Position and its DTOs
            CreateMap<Position, PositionReadDto>()
                .ForMember(dest => dest.Children, opt => opt.MapFrom(src => src.Children));

            // to crete a new position
            CreateMap<CreatePositionDto, Position>();

            //to update an existing position
            CreateMap<UpdatePositionDto, Position>();
        }
    }
}
