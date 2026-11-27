export const HR_PAGE_LIMIT = 20;

export const DEPARTMENT_NAME_MIN_LENGTH = 2;
export const DEPARTMENT_NAME_MAX_LENGTH = 100;

export const DEPARTMENT_UI = Object.freeze({
  DESCRIPTION:
    "Group employees into departments so you can include them in review cycles.",
  NEW: "New department",
  SEARCH_LABEL: "Search departments",
  SEARCH_PLACEHOLDER: "Search by name",
  NAME_COLUMN: "Name",
  EMPLOYEES_COLUMN: "Employees",
  ACTIONS_COLUMN: "Actions",
  EDIT: "Edit",
  DELETE: "Delete",
  EMPTY_TITLE: "No departments yet",
  EMPTY_TEXT: "Create your first department to start adding employees.",
  NO_MATCH_TITLE: "No departments found",
  NO_MATCH_TEXT: "No department name matches your search.",
  PAGE_OF: (page, totalPages) => `Page ${page} of ${totalPages}`,
  PREVIOUS: "Previous",
  NEXT: "Next",
  CREATE_TITLE: "New department",
  EDIT_TITLE: "Edit department",
  FORM_DESCRIPTION: "Each department needs a unique name.",
  NAME_LABEL: "Name",
  NAME_PLACEHOLDER: "Human Resources",
  SAVE: "Save",
  SAVING: "Saving",
  CANCEL: "Cancel",
  CREATED: "Department created",
  UPDATED: "Department updated",
  DELETED: "Department deleted",
  DELETE_TITLE: "Delete this department?",
  DELETE_TEXT: (name) => `"${name}" will be deleted. You can't undo this.`,
  DELETE_CONFIRM: "Delete department",
  DELETING: "Deleting",
  NAME_REQUIRED: "Enter a department name",
  NAME_LENGTH: (min, max) => `Use between ${min} and ${max} characters`,
});
