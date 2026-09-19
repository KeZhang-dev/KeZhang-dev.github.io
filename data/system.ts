/**
 * System-level branding and boot sequence.
 * Change `name` here to rebrand the boot screen and the top bar.
 */
export const system = {
  name: "KZ SYSTEM",
  version: "v1.0.0",
  /** Seconds the progress bar takes to run 0 -> 100%. */
  bootDuration: 2.2,
  /** Status lines shown one after another while loading. */
  bootSteps: ["启动", "初始化资料", "同步FBI资料", "生成报告", "连接安全模块"],
} as const;
