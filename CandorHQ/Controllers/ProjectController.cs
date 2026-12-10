
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.AspNetCore.Mvc;

namespace CandorHQ.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProjectController : ControllerBase
    {
        private readonly IProjectService _projectService;

        public ProjectController(IProjectService projectService)
        {
            _projectService = projectService;
        }

        // =====================================
        // PROJECT APIs
        // =====================================

        // GET ALL PROJECTS
        [HttpGet("GetAll")]
        public async Task<IActionResult> GetAll()
        {
            var projects = await _projectService.GetAllAsync();
            return Ok(projects);
        }

        // GET PROJECT BY ID
        [HttpGet("GetById/{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var project = await _projectService.GetByIdAsync(id);

            if (project == null)
            {
                return NotFound(new
                {
                    message = "Project not found."
                });
            }

            return Ok(project);
        }

        // GET LOCATIONS
        [HttpGet("GetLocations")]
        public async Task<IActionResult> GetLocations()
        {
            var locations = await _projectService.GetLocationsAsync();

            return Ok(locations.Select(x => new
            {
                id = x.Id,
                code = x.Code,
                name = x.Name
            }));
        }

        // GET PROJECT GROUPS
        [HttpGet("GetProjectGroups")]
        public async Task<IActionResult> GetProjectGroups()
        {
            var groups = await _projectService.GetProjectGroupsAsync();

            return Ok(groups.Select(x => new
            {
                projectGroupId = x.ProjectGroupId,
                projectGroupName = x.ProjectGroupName
            }));
        }

        // CREATE NEW PROJECT
        [HttpPost("Create")]
        public async Task<IActionResult> Create([FromBody] ProjectMgmt project)
        {
            if (project == null)
            {
                return BadRequest(new
                {
                    message = "Project details are required."
                });
            }

            var createdProject = await _projectService.CreateAsync(project);

            return CreatedAtAction(
                nameof(GetById),
                new { id = createdProject.ProjectMgmtId },
                createdProject
            );
        }

        // =====================================
        // PROJECT MEMBERS APIs
        // =====================================

        // GET MEMBERS BY PROJECT ID
        [HttpGet("GetMembersByProjectId/{projectId}")]
        public async Task<IActionResult> GetMembersByProjectId(int projectId)
        {
            if (projectId <= 0)
            {
                return BadRequest(new
                {
                    message = "Valid Project ID is required."
                });
            }

            var members = await _projectService.GetMembersByProjectIdAsync(projectId);
            return Ok(members);
        }

        // ADD PROJECT MEMBER
        [HttpPost("AddMember")]
        public async Task<IActionResult> AddMember([FromBody] ProjectMember member)
        {
            if (member == null)
            {
                return BadRequest(new
                {
                    message = "Member details are required."
                });
            }

            if (member.ProjectMgmtId <= 0 || member.EmpId <= 0)
            {
                return BadRequest(new
                {
                    message = "Valid Project ID and Employee ID are required."
                });
            }

            var createdMember = await _projectService.AddMemberAsync(member);

            return Ok(new
            {
                message = "Project member added successfully.",
                data = createdMember
            });
        }

        // UPDATE PROJECT MEMBER
        [HttpPut("UpdateMember/{id}")]
        public async Task<IActionResult> UpdateMember(
            int id,
            [FromBody] ProjectMember member)
        {
            if (member == null)
            {
                return BadRequest(new
                {
                    message = "Member details are required."
                });
            }

            if (id <= 0 || member.PrMemberId != id)
            {
                return BadRequest(new
                {
                    message = "Invalid member ID."
                });
            }

            var updatedMember = await _projectService.UpdateMemberAsync(member);

            if (updatedMember == null)
            {
                return NotFound(new
                {
                    message = "Project member not found."
                });
            }

            return Ok(new
            {
                message = "Project member updated successfully.",
                data = updatedMember
            });
        }

        // DELETE PROJECT MEMBER
        [HttpDelete("DeleteMember/{id}")]
        public async Task<IActionResult> DeleteMember(int id)
        {
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "Valid Member ID is required."
                });
            }

            var result = await _projectService.DeleteMemberAsync(id);

            if (!result)
            {
                return NotFound(new
                {
                    message = "Project member not found."
                });
            }

            return Ok(new
            {
                message = "Project member deleted successfully."
            });
        }

        // =====================================
        // PROJECT MILESTONES APIs
        // =====================================

        // GET MILESTONES BY PROJECT ID
        [HttpGet("GetMilestonesByProjectId/{projectId}")]
        public async Task<IActionResult> GetMilestonesByProjectId(int projectId)
        {
            if (projectId <= 0)
            {
                return BadRequest(new
                {
                    message = "Valid Project ID is required."
                });
            }

            var milestones = await _projectService.GetMilestonesByProjectIdAsync(projectId);
            return Ok(milestones);
        }

        // ADD MILESTONE
        [HttpPost("AddMilestone")]
        public async Task<IActionResult> AddMilestone([FromBody] ProjectMilestone milestone)
        {
            if (milestone == null)
            {
                return BadRequest(new
                {
                    message = "Milestone data is required."
                });
            }

            if (milestone.ProjectId <= 0)
            {
                return BadRequest(new
                {
                    message = "Valid Project ID is required."
                });
            }

            var result = await _projectService.AddMilestoneAsync(milestone);

            return Ok(new
            {
                message = "Milestone added successfully.",
                data = result
            });
        }

        // UPDATE MILESTONE
        [HttpPut("UpdateMilestone/{id}")]
        public async Task<IActionResult> UpdateMilestone(
            int id,
            [FromBody] ProjectMilestone milestone)
        {
            if (milestone == null)
            {
                return BadRequest(new
                {
                    message = "Milestone data is required."
                });
            }

            if (id <= 0 || id != milestone.ProjMilestoneId)
            {
                return BadRequest(new
                {
                    message = "Invalid milestone ID."
                });
            }

            var result = await _projectService.UpdateMilestoneAsync(milestone);

            if (result == null)
            {
                return NotFound(new
                {
                    message = "Milestone not found."
                });
            }

            return Ok(new
            {
                message = "Milestone updated successfully.",
                data = result
            });
        }


        // DELETE MILESTONE
        [HttpDelete("DeleteMilestone/{id}")]
        public async Task<IActionResult> DeleteMilestone(int id)
        {
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "Valid Milestone ID is required."
                });
            }

            var result = await _projectService.DeleteMilestoneAsync(id);

            if (!result)
            {
                return NotFound(new
                {
                    message = "Milestone not found."
                });
            }

            return Ok(new
            {
                message = "Milestone deleted successfully."
            });
        }



        // =====================================
        // PROJECT TASKS APIs
        // =====================================

        // GET TASKS BY PROJECT ID
        [HttpGet("GetTasksByProjectId/{projectId}")]
        public async Task<IActionResult> GetTasksByProjectId(int projectId)
        {
            if (projectId <= 0)
            {
                return BadRequest(new
                {
                    message = "Valid Project ID is required."
                });
            }

            var tasks = await _projectService.GetTasksByProjectIdAsync(projectId);

            return Ok(tasks);
        }

        // ADD PROJECT TASK
        [HttpPost("AddTask")]
        public async Task<IActionResult> AddTask([FromBody] ProjectTask task)
        {
            if (task == null)
            {
                return BadRequest(new
                {
                    message = "Task details are required."
                });
            }

            if (task.ProjectId <= 0)
            {
                return BadRequest(new
                {
                    message = "Valid Project ID is required."
                });
            }

            if (string.IsNullOrWhiteSpace(task.TaskTitle))
            {
                return BadRequest(new
                {
                    message = "Task title is required."
                });
            }

            if (task.MilestoneId <= 0)
            {
                return BadRequest(new
                {
                    message = "Valid Milestone ID is required."
                });
            }

            var result = await _projectService.AddTaskAsync(task);

            return Ok(new
            {
                message = "Project task added successfully.",
                data = result
            });
        }

        // UPDATE PROJECT TASK
        [HttpPut("UpdateTask/{id}")]
        public async Task<IActionResult> UpdateTask(
            int id,
            [FromBody] ProjectTask task)
        {
            if (task == null)
            {
                return BadRequest(new
                {
                    message = "Task details are required."
                });
            }

            if (id <= 0 || task.TaskId != id)
            {
                return BadRequest(new
                {
                    message = "Invalid task ID."
                });
            }

            var result = await _projectService.UpdateTaskAsync(task);

            if (result == null)
            {
                return NotFound(new
                {
                    message = "Project task not found."
                });
            }

            return Ok(new
            {
                message = "Project task updated successfully.",
                data = result
            });
        }

        // DELETE PROJECT TASK
        [HttpDelete("DeleteTask/{id}")]
        public async Task<IActionResult> DeleteTask(int id)
        {
            if (id <= 0)
            {
                return BadRequest(new
                {
                    message = "Valid Task ID is required."
                });
            }

            var result = await _projectService.DeleteTaskAsync(id);

            if (!result)
            {
                return NotFound(new
                {
                    message = "Project task not found."
                });
            }

            return Ok(new
            {
                message = "Project task deleted successfully."
            });
        }


        // ==========================================
        // PROJECT ISSUE TRACKER
        // ==========================================

        // GET ISSUES BY PROJECT ID
        [HttpGet("GetIssuesByProjectId/{projectId}")]
        public async Task<IActionResult> GetIssuesByProjectId(int projectId)
        {
            if (projectId <= 0)
                return BadRequest(new { message = "Invalid project ID." });

            var issues = await _projectService.GetIssuesByProjectIdAsync(projectId);

            return Ok(issues);
        }

        // ADD ISSUE
        [HttpPost("AddIssue")]
        public async Task<IActionResult> AddIssue([FromBody] ProjectIssue issue)
        {
            if (issue == null)
                return BadRequest(new { message = "Invalid issue details." });

            if (issue.ProjectMgmtId == null || issue.ProjectMgmtId <= 0)
                return BadRequest(new { message = "Project ID is required." });

            if (string.IsNullOrWhiteSpace(issue.Description))
                return BadRequest(new { message = "Issue description is required." });

            issue.CreatedDt = DateTime.Now;

            var result = await _projectService.AddIssueAsync(issue);

            return Ok(new
            {
                message = "Issue added successfully.",
                data = result
            });
        }

        // UPDATE ISSUE
        [HttpPut("UpdateIssue/{id}")]
        public async Task<IActionResult> UpdateIssue(
            int id,
            [FromBody] ProjectIssue issue)
        {
            if (id <= 0 || issue == null)
                return BadRequest(new { message = "Invalid issue details." });

            if (id != issue.IssueId)
                return BadRequest(new { message = "Issue ID mismatch." });

            if (string.IsNullOrWhiteSpace(issue.Description))
                return BadRequest(new { message = "Issue description is required." });

            issue.ModifiedDt = DateTime.Now;

            var result = await _projectService.UpdateIssueAsync(issue);

            if (result == null)
                return NotFound(new { message = "Issue not found." });

            return Ok(new
            {
                message = "Issue updated successfully.",
                data = result
            });
        }

        // DELETE ISSUE
        [HttpDelete("DeleteIssue/{id}")]
        public async Task<IActionResult> DeleteIssue(int id)
        {
            if (id <= 0)
                return BadRequest(new { message = "Invalid issue ID." });

            var result = await _projectService.DeleteIssueAsync(id);

            if (!result)
                return NotFound(new { message = "Issue not found." });

            return Ok(new { message = "Issue deleted successfully." });
        }


        // =====================================
        // GET CHECKLISTS BY PROJECT ID
        // =====================================
        [HttpGet("GetCheckListsByProjectId/{projectId}")]
        public async Task<IActionResult> GetCheckListsByProjectId(int projectId)
        {
            var result = await _projectService.GetCheckListsByProjectIdAsync(projectId);

            return Ok(new
            {
                success = true,
                data = result
            });
        }


        // =====================================
        // ADD CHECKLIST
        // =====================================
        [HttpPost("AddCheckList")]
        public async Task<IActionResult> AddCheckList([FromBody] ProjectCheckList checkList)
        {
            if (checkList == null)
                return BadRequest(new { message = "Invalid checklist data." });

            var result = await _projectService.AddCheckListAsync(checkList);

            return Ok(new
            {
                success = true,
                message = "Checklist added successfully.",
                data = result
            });
        }


        // =====================================
        // UPDATE CHECKLIST
        // =====================================
        [HttpPut("UpdateCheckList/{id}")]
        public async Task<IActionResult> UpdateCheckList(int id, [FromBody] ProjectCheckList checkList)
        {
            if (checkList == null)
                return BadRequest(new { message = "Invalid checklist data." });

            if (id != checkList.CheckListId)
                return BadRequest(new { message = "Checklist ID mismatch." });

            var result = await _projectService.UpdateCheckListAsync(checkList);

            if (result == null)
                return NotFound(new { message = "Checklist not found." });

            return Ok(new
            {
                success = true,
                message = "Checklist updated successfully.",
                data = result
            });
        }


        // =====================================
        // DELETE CHECKLIST
        // =====================================
        [HttpDelete("DeleteCheckList/{id}")]
        public async Task<IActionResult> DeleteCheckList(int id)
        {
            var result = await _projectService.DeleteCheckListAsync(id);

            if (!result)
                return NotFound(new { message = "Checklist not found." });

            return Ok(new
            {
                success = true,
                message = "Checklist deleted successfully."
            });
        }
    }


}
