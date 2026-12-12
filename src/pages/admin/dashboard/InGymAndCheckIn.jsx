export const insideNow = (checkIns) =>
  checkIns.filter((c) => c.status === "Success" && !c.checkedOut);
