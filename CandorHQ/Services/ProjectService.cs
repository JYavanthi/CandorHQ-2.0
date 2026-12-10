
using CandorHQ.Interface;
using CandorHQ.Modules;

namespace CandorHQ.Services
{
    public class ProjectService : IProjectService
    {
        private readonly IProjectRepository _projectRepository;

        private const string ProjectPrefix = "TV003";

        public ProjectService(IProjectRepository projectRepository)
        {
            _projectRepository = projectRepository;
        }

        // =====================================
        // PROJECT
        // =====================================

        public async Task<List<ProjectMgmt>> GetAllAsync()
        {
            return await _projectRepository.GetAllAsync();
        }

        public async Task<ProjectMgmt?> GetByIdAsync(int id)
        {
            return await _projectRepository.GetByIdAsync(id);
        }

        public async Task<List<ProjectGroup>> GetProjectGroupsAsync()
        {
            return await _projectRepository.GetProjectGroupsAsync();
        }

        public async Task<List<UnitMaster>> GetLocationsAsync()
        {
            return await _projectRepository.GetLocationsAsync();
        }

        // =====================================
        // CREATE PROJECT
        // =====================================

        public async Task<ProjectMgmt> CreateAsync(ProjectMgmt project)
        {
            var currentYear = DateTime.Now.Year;

            var projects = await _projectRepository.GetAllAsync();

            var lastSequence = projects
                .Where(x => !string.IsNullOrWhiteSpace(x.ProjectCode))
                .Select(x =>
                {
                    var parts = x.ProjectCode.Split('/');

                    if (parts.Length == 4 &&
                        parts[0] == ProjectPrefix &&
                        parts[1] == "PM" &&
                        parts[2] == currentYear.ToString() &&
                        int.TryParse(parts[3], out int sequence))
                    {
                        return sequence;
                    }

                    return 0;
                })
                .DefaultIfEmpty(0)
                .Max();

            var nextSequence = lastSequence + 1;

            project.ProjectCode =
                $"{ProjectPrefix}/PM/{currentYear}/{nextSequence}";

            project.CreatedDt = DateTime.Now;
            project.IsActive = true;

            return await _projectRepository.CreateAsync(project);
        }

        // =====================================
        // PROJECT MEMBERS
        // =====================================

        public async Task<List<ProjectMember>> GetMembersByProjectIdAsync(int projectId)
        {
            return await _projectRepository.GetMembersByProjectIdAsync(projectId);
        }

        public async Task<ProjectMember> AddMemberAsync(ProjectMember member)
        {
            member.CreatedDt = DateTime.Now;

            return await _projectRepository.AddMemberAsync(member);
        }

        public async Task<ProjectMember?> UpdateMemberAsync(ProjectMember member)
        {
            member.ModifiedDt = DateTime.Now;

            return await _projectRepository.UpdateMemberAsync(member);
        }

        public async Task<bool> DeleteMemberAsync(int id)
        {
            return await _projectRepository.DeleteMemberAsync(id);
        }

        // =====================================
        // PROJECT MILESTONES
        // =====================================

        public async Task<List<ProjectMilestone>> GetMilestonesByProjectIdAsync(int projectId)
        {
            return await _projectRepository.GetMilestonesByProjectIdAsync(projectId);
        }

        public async Task<ProjectMilestone> AddMilestoneAsync(ProjectMilestone milestone)
        {
            milestone.CreatedDt = DateTime.Now;
            milestone.IsActive = true;

            return await _projectRepository.AddMilestoneAsync(milestone);
        }

        public async Task<ProjectMilestone?> UpdateMilestoneAsync(ProjectMilestone milestone)
        {
            milestone.ModifiedDt = DateTime.Now;

            return await _projectRepository.UpdateMilestoneAsync(milestone);
        }

        public async Task<bool> DeleteMilestoneAsync(int id)
        {
            return await _projectRepository.DeleteMilestoneAsync(id);
        }

        // =====================================
        // PROJECT TASKS
        // =====================================

        public async Task<List<ProjectTask>> GetTasksByProjectIdAsync(int projectId)
        {
            return await _projectRepository.GetTasksByProjectIdAsync(projectId);
        }

        public async Task<ProjectTask> AddTaskAsync(ProjectTask task)
        {
            task.CreatedDt = DateTime.Now;
            task.IsActive = true;

            return await _projectRepository.AddTaskAsync(task);
        }

        public async Task<ProjectTask?> UpdateTaskAsync(ProjectTask task)
        {
            task.ModifiedDt = DateTime.Now;

            return await _projectRepository.UpdateTaskAsync(task);
        }

        public async Task<bool> DeleteTaskAsync(int id)
        {
            return await _projectRepository.DeleteTaskAsync(id);
        }

        // =====================================
        // PROJECT ISSUE TRACKER
        // =====================================

        public async Task<List<ProjectIssue>> GetIssuesByProjectIdAsync(int projectId)
        {
            return await _projectRepository.GetIssuesByProjectIdAsync(projectId);
        }

        public async Task<ProjectIssue> AddIssueAsync(ProjectIssue issue)
        {
            issue.CreatedDt = DateTime.Now;

            return await _projectRepository.AddIssueAsync(issue);
        }

        public async Task<ProjectIssue?> UpdateIssueAsync(ProjectIssue issue)
        {
            issue.ModifiedDt = DateTime.Now;

            return await _projectRepository.UpdateIssueAsync(issue);
        }

        public async Task<bool> DeleteIssueAsync(int id)
        {
            return await _projectRepository.DeleteIssueAsync(id);
        }

        // =====================================
        // GET CHECKLISTS BY PROJECT ID
        // =====================================
        public async Task<List<ProjectCheckList>> GetCheckListsByProjectIdAsync(int projectId)
        {
            return await _projectRepository.GetCheckListsByProjectIdAsync(projectId);
        }


        // =====================================
        // ADD CHECKLIST
        // =====================================
        public async Task<ProjectCheckList> AddCheckListAsync(ProjectCheckList checkList)
        {
            checkList.CreatedDt = DateTime.Now;

            return await _projectRepository.AddCheckListAsync(checkList);
        }


        // =====================================
        // UPDATE CHECKLIST
        // =====================================
        public async Task<ProjectCheckList?> UpdateCheckListAsync(ProjectCheckList checkList)
        {
            checkList.ModifiedDt = DateTime.Now;

            return await _projectRepository.UpdateCheckListAsync(checkList);
        }


        // =====================================
        // DELETE CHECKLIST
        // =====================================
        public async Task<bool> DeleteCheckListAsync(int id)
        {
            return await _projectRepository.DeleteCheckListAsync(id);
        }
    }
}
