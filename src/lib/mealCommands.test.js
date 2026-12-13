import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDeleteCommand, createCommandHistory } from './mealCommands.js';

function fakeRepo() {
  const calls = [];
  return {
    calls,
    deleteMeal: async (uid, id) => calls.push(['delete', uid, id]),
    addMeal: async (uid, item) => calls.push(['add', uid, item.name]),
  };
}

const item = { id: 'm1', name: '닭가슴살', date: '2026-12-13', mealType: 'lunch', amount: 100 };

test('삭제 명령을 실행하면 deleteMeal이 호출되고 되돌리기가 가능해진다', async () => {
  const repo = fakeRepo();
  const history = createCommandHistory();
  await history.run(createDeleteCommand(repo, 'u1', item));
  assert.deepEqual(repo.calls, [['delete', 'u1', 'm1']]);
  assert.equal(history.canUndo(), true);
});

test('되돌리기를 하면 같은 기록을 다시 추가하고, 한 번만 되돌릴 수 있다', async () => {
  const repo = fakeRepo();
  const history = createCommandHistory();
  await history.run(createDeleteCommand(repo, 'u1', item));
  assert.equal(await history.undo(), true);
  assert.deepEqual(repo.calls[1], ['add', 'u1', '닭가슴살']);
  assert.equal(history.canUndo(), false);
  assert.equal(await history.undo(), false);
});

test('실행이 실패하면 기록하지 않는다', async () => {
  const repo = {
    deleteMeal: async () => {
      throw new Error('network');
    },
    addMeal: async () => {},
  };
  const history = createCommandHistory();
  await assert.rejects(history.run(createDeleteCommand(repo, 'u1', item)));
  assert.equal(history.canUndo(), false);
});
