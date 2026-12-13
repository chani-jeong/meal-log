// Command 패턴: "삭제" 작업을 실행(execute)과 되돌리기(undo)를 가진 객체로 만듭니다.
// 화면(App)은 명령 객체를 실행만 하고, 되돌리는 방법은 명령 객체가 알고 있습니다.

// 식사 기록 삭제 명령. repo에는 deleteMeal, addMeal 함수가 있어야 합니다.
export function createDeleteCommand(repo, uid, item) {
  return {
    label: `"${item.name}" 삭제`,
    execute: () => repo.deleteMeal(uid, item.id),
    undo: () => repo.addMeal(uid, item),
  };
}

// 마지막으로 실행한 명령 하나를 기억했다가 되돌립니다.
export function createCommandHistory() {
  let last = null;

  return {
    async run(command) {
      await command.execute(); // 실패하면 기록하지 않고 에러를 그대로 넘깁니다.
      last = command;
    },
    async undo() {
      if (!last) return false;
      const command = last;
      await command.undo();
      last = null;
      return true;
    },
    canUndo() {
      return last !== null;
    },
  };
}
