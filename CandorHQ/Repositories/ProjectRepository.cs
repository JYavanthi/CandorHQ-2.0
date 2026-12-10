
using CandorHQ.Data;
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.EntityFrameworkCore;

namespace CandorHQ.Repositories
{
    public class ProjectRepository : IProjectRepository
    {
        private readonly CandorHqDbContext _context;

        public ProjectRepository(CandorHqDbContext context)
        {
            _context = context;
        }

        public async Task<List<ProjectMgmt>> GetAllAsync()
        {
            return await _context.ProjectMgmts
                .AsNoTracking()
                .OrderByDescending(x => x.ProjectMgmtId)
                .ToListAsync();
        }

        public async Task<ProjectMgmt?> GetByIdAsync(int id)
        {
            return await _context.ProjectMgmts
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.ProjectMgmtId == id);
        }

        // CREATE PROJECT
        public async Task<ProjectMgmt> CreateAsync(ProjectMgmt project)
        {
            await _context.ProjectMgmts.AddAsync(project);
            await _context.SaveChangesAsync();
            return project;
        }

        public async Task<List<ProjectGroup>> GetProjectGroupsAsync()
        {
            return await _context.ProjectGroups
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderBy(x => x.ProjectGroupName)
                .ToListAsync();
        }

        public async Task<List<UnitMaster>> GetLocationsAsync()
        {
            return await _context.UnitMasters
                .AsNoTracking()
                .Where(x => x.IsActive == true)
                .OrderBy(x => x.Name)
                .ToListAsync();
        }




        // =====================================
        // PROJECT TASKS
        // =====================================

        // GET TASKS BY PROJECT ID
        public async Task<List<ProjectTask>> GetTasksByProjectIdAsync(int projectId)
        {
            return await _context.Set<ProjectTask>()
                .AsNoTracking()
                .Where(x => x.ProjectId == projectId && x.IsActive != false)
                .OrderBy(x => x.TaskId)
                .ToListAsync();
        }

        // ADD PROJECT TASK
        public async Task<ProjectTask> AddTaskAsync(ProjectTask task)
        {
            await _context.Set<ProjectTask>().AddAsync(task);
            await _context.SaveChangesAsync();

            return task;
        }

        // UPDATE PROJECT TASK
        public async Task<ProjectTask?> UpdateTaskAsync(ProjectTask task)
        {
            var existingTask = await _context.Set<ProjectTask>()
                .FirstOrDefaultAsync(x => x.TaskId == task.TaskId);

            if (existingTask == null)
                return null;

            existingTask.TaskCode = task.TaskCode;
            existingTask.MilestoneId = task.MilestoneId;
            existingTask.ProjectId = task.ProjectId;
            existingTask.Owner = task.Owner;
            existingTask.EmpId = task.EmpId;
            existingTask.AssignTo = task.AssignTo;
            existingTask.Duration = task.Duration;
            existingTask.ParentTaskId = task.ParentTaskId;
            existingTask.PlannedCost = task.PlannedCost;
            existingTask.ActualCost = task.ActualCost;
            existingTask.Responsible = task.Responsible;
            existingTask.Accountable = task.Accountable;
            existingTask.Consulted = task.Consulted;
            existingTask.Informed = task.Informed;
            existingTask.TaskTitle = task.TaskTitle;
            existingTask.TaskDesc = task.TaskDesc;
            existingTask.Prority = task.Prority;
            existingTask.Priority = task.Priority;
            existingTask.WorkHours = task.WorkHours;
            existingTask.Status = task.Status;
            existingTask.CompletionDate = task.CompletionDate;
            existingTask.StartDt = task.StartDt;
            existingTask.EndDt = task.EndDt;
            existingTask.ActualStartDt = task.ActualStartDt;
            existingTask.ActualEndDt = task.ActualEndDt;
            existingTask.Projectphase = task.Projectphase;
            existingTask.IsSubtask = task.IsSubtask;
            existingTask.IsActive = task.IsActive;
            existingTask.Dependency = task.Dependency;
            existingTask.AdditionalNotes = task.AdditionalNotes;
            existingTask.ModifiedBy = task.ModifiedBy;
            existingTask.ModifiedDt = DateTime.Now;

            await _context.SaveChangesAsync();

            return existingTask;
        }

        // DELETE PROJECT TASK
        public async Task<bool> DeleteTaskAsync(int id)
        {
            var task = await _context.Set<ProjectTask>()
                .FirstOrDefaultAsync(x => x.TaskId == id);

            if (task == null)
                return false;

            _context.Set<ProjectTask>().Remove(task);

            await _context.SaveChangesAsync();

            return true;
        }


        // =====================================
        // PROJECT MEMBERS
        // =====================================

        // GET MEMBERS BY PROJECT ID
        public async Task<List<ProjectMember>> GetMembersByProjectIdAsync(int projectId)
        {
            return await _context.Set<ProjectMember>()
                .AsNoTracking()
                .Where(x => x.ProjectMgmtId == projectId)
                .OrderBy(x => x.PrMemberId)
                .ToListAsync();
        }

        // ADD PROJECT MEMBER
        public async Task<ProjectMember> AddMemberAsync(ProjectMember member)
        {
            await _context.Set<ProjectMember>().AddAsync(member);
            await _context.SaveChangesAsync();
            return member;
        }

        // UPDATE PROJECT MEMBER
        public async Task<ProjectMember?> UpdateMemberAsync(ProjectMember member)
        {
            var existingMember = await _context.Set<ProjectMember>()
                .FirstOrDefaultAsync(x => x.PrMemberId == member.PrMemberId);

            if (existingMember == null)
                return null;

            existingMember.EmpId = member.EmpId;
            existingMember.Role = member.Role;
            existingMember.Type = member.Type;
            existingMember.Responsible = member.Responsible;
            existingMember.Accountable = member.Accountable;
            existingMember.Consulted = member.Consulted;
            existingMember.Informed = member.Informed;
            existingMember.ModifiedBy = member.ModifiedBy;
            existingMember.ModifiedDt = DateTime.Now;

            await _context.SaveChangesAsync();
            return existingMember;
        }

        // DELETE PROJECT MEMBER
        public async Task<bool> DeleteMemberAsync(int id)
        {
            var member = await _context.Set<ProjectMember>()
                .FirstOrDefaultAsync(x => x.PrMemberId == id);

            if (member == null)
                return false;

            _context.Set<ProjectMember>().Remove(member);
            await _context.SaveChangesAsync();
            return true;
        }



        // =====================================
        // PROJECT MILESTONES
        // =====================================

        // GET MILESTONES BY PROJECT ID
        public async Task<List<ProjectMilestone>> GetMilestonesByProjectIdAsync(int projectId)
        {
            return await _context.Set<ProjectMilestone>()
                .AsNoTracking()
                .Where(x => x.ProjectId == projectId && x.IsActive != false)
                .OrderBy(x => x.ProjMilestoneId)
                .ToListAsync();
        }

        // ADD PROJECT MILESTONE
        public async Task<ProjectMilestone> AddMilestoneAsync(ProjectMilestone milestone)
        {
            await _context.Set<ProjectMilestone>().AddAsync(milestone);
            await _context.SaveChangesAsync();
            return milestone;
        }

        // UPDATE PROJECT MILESTONE
        public async Task<ProjectMilestone?> UpdateMilestoneAsync(ProjectMilestone milestone)
        {
            var existingMilestone = await _context.Set<ProjectMilestone>()
                .FirstOrDefaultAsync(x => x.ProjMilestoneId == milestone.ProjMilestoneId);

            if (existingMilestone == null)
                return null;

            existingMilestone.ProjectId = milestone.ProjectId;
            existingMilestone.MilestoneTitle = milestone.MilestoneTitle;
            existingMilestone.MilestoneDesc = milestone.MilestoneDesc;
            existingMilestone.MilestoneStatus = milestone.MilestoneStatus;
            existingMilestone.Owner = milestone.Owner;
            existingMilestone.Priority = milestone.Priority;
            existingMilestone.Status = milestone.Status;
            existingMilestone.StartDt = milestone.StartDt;
            existingMilestone.EndDt = milestone.EndDt;
            existingMilestone.ActualStartDt = milestone.ActualStartDt;
            existingMilestone.ActualEndDt = milestone.ActualEndDt;
            existingMilestone.FinishStartDt = milestone.FinishStartDt;
            existingMilestone.FinishEndDt = milestone.FinishEndDt;
            existingMilestone.ActualFinishStartDt = milestone.ActualFinishStartDt;
            existingMilestone.ActualFinishEndDt = milestone.ActualFinishEndDt;
            existingMilestone.IsActive = milestone.IsActive;
            existingMilestone.ModifiedBy = milestone.ModifiedBy;
            existingMilestone.ModifiedDt = DateTime.Now;

            await _context.SaveChangesAsync();
            return existingMilestone;
        }

        // DELETE PROJECT MILESTONE
        public async Task<bool> DeleteMilestoneAsync(int id)
        {
            var milestone = await _context.Set<ProjectMilestone>()
                .FirstOrDefaultAsync(x => x.ProjMilestoneId == id);

            if (milestone == null)
                return false;

            _context.Set<ProjectMilestone>().Remove(milestone);
            await _context.SaveChangesAsync();
            return true;
        }


        // ==========================================
        // PROJECT ISSUE TRACKER
        // ==========================================

        // GET ISSUES BY PROJECT ID
        public async Task<List<ProjectIssue>> GetIssuesByProjectIdAsync(int projectId)
        {
            return await _context.Set<ProjectIssue>()
                .AsNoTracking()
                .Where(x => x.ProjectMgmtId == projectId)
                .OrderByDescending(x => x.IssueId)
                .ToListAsync();
        }

        // ADD ISSUE
        public async Task<ProjectIssue> AddIssueAsync(ProjectIssue issue)
        {
            await _context.Set<ProjectIssue>().AddAsync(issue);
            await _context.SaveChangesAsync();

            return issue;
        }

        // UPDATE ISSUE
        public async Task<ProjectIssue?> UpdateIssueAsync(ProjectIssue issue)
        {
            var existingIssue = await _context.Set<ProjectIssue>()
                .FirstOrDefaultAsync(x => x.IssueId == issue.IssueId);

            if (existingIssue == null)
                return null;

            existingIssue.IssueCode = issue.IssueCode;
            existingIssue.TaskId = issue.TaskId;
            existingIssue.ProjectMgmtId = issue.ProjectMgmtId;
            existingIssue.SubTaskId = issue.SubTaskId;
            existingIssue.MileStoneId = issue.MileStoneId;
            existingIssue.ProjectLevel = issue.ProjectLevel;
            existingIssue.Description = issue.Description;
            existingIssue.Priority = issue.Priority;
            existingIssue.Impact = issue.Impact;
            existingIssue.DateOpened = issue.DateOpened;
            existingIssue.DateClosed = issue.DateClosed;
            existingIssue.CompletionDate = issue.CompletionDate;
            existingIssue.IssueOwner = issue.IssueOwner;
            existingIssue.Department = issue.Department;
            existingIssue.Status = issue.Status;
            existingIssue.Notes = issue.Notes;
            existingIssue.AssignedTo = issue.AssignedTo;
            existingIssue.AssignedBy = issue.AssignedBy;
            existingIssue.AssignedOn = issue.AssignedOn;
            existingIssue.ModifiedBy = issue.ModifiedBy;
            existingIssue.ModifiedDt = DateTime.Now;

            await _context.SaveChangesAsync();

            return existingIssue;
        }

        // DELETE ISSUE
        public async Task<bool> DeleteIssueAsync(int id)
        {
            var issue = await _context.Set<ProjectIssue>()
                .FirstOrDefaultAsync(x => x.IssueId == id);

            if (issue == null)
                return false;

            _context.Set<ProjectIssue>().Remove(issue);

            await _context.SaveChangesAsync();

            return true;
        }


        // =====================================
        // GET CHECKLISTS BY PROJECT ID
        // =====================================
        public async Task<List<ProjectCheckList>> GetCheckListsByProjectIdAsync(int projectId)
        {
            return await _context.Set<ProjectCheckList>()
                .Where(x => x.ProjectMgmtId == projectId)
                .OrderByDescending(x => x.CheckListId)
                .ToListAsync();
        }


        // =====================================
        // ADD CHECKLIST
        // =====================================
        public async Task<ProjectCheckList> AddCheckListAsync(ProjectCheckList checkList)
        {
            await _context.Set<ProjectCheckList>().AddAsync(checkList);
            await _context.SaveChangesAsync();

            return checkList;
        }


        // =====================================
        // UPDATE CHECKLIST
        // =====================================
        public async Task<ProjectCheckList?> UpdateCheckListAsync(ProjectCheckList checkList)
        {
            var existing = await _context.Set<ProjectCheckList>()
                .FirstOrDefaultAsync(x => x.CheckListId == checkList.CheckListId);

            if (existing == null)
                return null;

            existing.CheckListTitle = checkList.CheckListTitle;
            existing.TaskId = checkList.TaskId;
            existing.ProjectMgmtId = checkList.ProjectMgmtId;
            existing.SubTaskId = checkList.SubTaskId;
            existing.MileStoneId = checkList.MileStoneId;
            existing.ProjectLevel = checkList.ProjectLevel;
            existing.Description = checkList.Description;
            existing.ModifiedBy = checkList.ModifiedBy;
            existing.ModifiedDt = DateTime.Now;

            await _context.SaveChangesAsync();

            return existing;
        }


        // =====================================
        // DELETE CHECKLIST
        // =====================================
        public async Task<bool> DeleteCheckListAsync(int id)
        {
            var existing = await _context.Set<ProjectCheckList>()
                .FirstOrDefaultAsync(x => x.CheckListId == id);

            if (existing == null)
                return false;

            _context.Set<ProjectCheckList>().Remove(existing);

            await _context.SaveChangesAsync();

            return true;
        }
    }



}
