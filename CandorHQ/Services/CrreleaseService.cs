
using CandorHQ.Interface;
using CandorHQ.Modules;

namespace CandorHQ.Services
{
    public class CrreleaseService : ICrreleaseService
    {
        private readonly ICrreleaseRepository _repository;

        public CrreleaseService(ICrreleaseRepository repository)
        {
            _repository = repository;
        }

        public async Task<List<Crrelease>> GetByChangeRequestIdAsync(int changeRequestId)
        {
            return await _repository.GetByChangeRequestIdAsync(changeRequestId);
        }

        public async Task<Crrelease?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        public async Task<Crrelease> CreateAsync(Crrelease release)
        {
            if (release.Itcrid <= 0)
                throw new Exception("Valid Change Request ID is required.");

            if (release.SysLandscape <= 0)
                throw new Exception("System Landscape is required.");

            if (string.IsNullOrWhiteSpace(release.ReleaseComments))
                throw new Exception("Release comments are required.");

            return await _repository.CreateAsync(release);
        }

        public async Task<Crrelease?> UpdateAsync(Crrelease release)
        {
            if (release.CrreleaseId <= 0)
                throw new Exception("Valid Release ID is required.");

            if (string.IsNullOrWhiteSpace(release.ReleaseComments))
                throw new Exception("Release comments are required.");

            return await _repository.UpdateAsync(release);
        }

        // APPROVE RELEASE
        public async Task<Crrelease?> ApproveAsync(int releaseId, int approvedBy)
        {
            if (releaseId <= 0)
                throw new Exception("Valid Release ID is required.");

            if (approvedBy <= 0)
                throw new Exception("Valid Approver ID is required.");

            return await _repository.ApproveAsync(releaseId, approvedBy);
        }
    }
}
