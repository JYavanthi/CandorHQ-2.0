
using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface IProjectService
    {
        Task<List<ProjectMgmt>> GetAllAsync();

        Task<ProjectMgmt?> GetByIdAsync(int id);

        Task<ProjectMgmt> CreateAsync(ProjectMgmt project);

        Task<List<UnitMaster>> GetLocationsAsync();

        Task<List<ProjectGroup>> GetProjectGroupsAsync();

        // PROJECT MEMBERS
        Task<List<ProjectMember>> GetMembersByProjectIdAsync(int projectId);

        Task<ProjectMember> AddMemberAsync(ProjectMember member);

        Task<ProjectMember?> UpdateMemberAsync(ProjectMember member);

        Task<bool> DeleteMemberAsync(int id);

        // PROJECT MILESTONES
        Task<List<ProjectMilestone>> GetMilestonesByProjectIdAsync(int projectId);

        Task<ProjectMilestone> AddMilestoneAsync(ProjectMilestone milestone);

        Task<ProjectMilestone?> UpdateMilestoneAsync(ProjectMilestone milestone);

        Task<bool> DeleteMilestoneAsync(int id);

        // PROJECT TASKS
        Task<List<ProjectTask>> GetTasksByProjectIdAsync(int projectId);

        Task<ProjectTask> AddTaskAsync(ProjectTask task);

        Task<ProjectTask?> UpdateTaskAsync(ProjectTask task);

        Task<bool> DeleteTaskAsync(int id);


        // Project Issue Tracker
        Task<List<ProjectIssue>> GetIssuesByProjectIdAsync(int projectId);
        Task<ProjectIssue> AddIssueAsync(ProjectIssue issue);
        Task<ProjectIssue?> UpdateIssueAsync(ProjectIssue issue);
        Task<bool> DeleteIssueAsync(int id);


        // =====================================
        // PROJECT CHECKLIST
        // =====================================

        Task<List<ProjectCheckList>> GetCheckListsByProjectIdAsync(int projectId);

        Task<ProjectCheckList> AddCheckListAsync(ProjectCheckList checkList);

        Task<ProjectCheckList?> UpdateCheckListAsync(ProjectCheckList checkList);

        Task<bool> DeleteCheckListAsync(int id);
    }
}
