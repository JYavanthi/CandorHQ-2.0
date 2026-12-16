
using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface ICrreleaseRepository
    {
        // GET RELEASES BY CHANGE REQUEST
        Task<List<Crrelease>> GetByChangeRequestIdAsync(int changeRequestId);

        // GET RELEASE BY ID
        Task<Crrelease?> GetByIdAsync(int id);

        // CREATE RELEASE
        Task<Crrelease> CreateAsync(Crrelease release);

        // UPDATE RELEASE
        Task<Crrelease?> UpdateAsync(Crrelease release);

        Task<Crrelease?> ApproveAsync(int releaseId, int approvedBy);
    }
}
