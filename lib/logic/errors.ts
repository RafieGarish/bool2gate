export type IssueCode =
  | "character" | "length" | "variables" | "gates" | "assignment" | "operand"
  | "end" | "consecutive" | "open" | "close" | "mismatch" | "emptyGroup" | "internal";

export class LogicIssue extends Error {
  constructor(
    public code: IssueCode,
    public start: number,
    public end: number,
    public token = "",
    public expected = "",
  ) {
    super(code);
    this.name = "LogicIssue";
  }
}
