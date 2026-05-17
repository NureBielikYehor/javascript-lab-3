import { computed, ref, watch } from 'vue';
import { defineStore } from 'pinia';

const STORAGE_KEY = 'javascript-lab-3-tasks';
const DEFAULT_TASKS = [
  {
    id: 1714830000001,
    title: 'Підготувати структуру лабораторної',
    description: 'Створити маршрути, підключити Pinia та перевірити навігацію.',
    category: 'Навчання',
    priority: 'high',
    deadline: '2026-05-05',
    completed: false
  },
  {
    id: 1714830000002,
    title: 'Оновити README для захисту',
    description: 'Додати короткий опис реалізації та ключові рішення.',
    category: 'Документація',
    priority: 'medium',
    deadline: '2026-05-06',
    completed: true
  },
  {
    id: 1714830000003,
    title: 'Перевірити статистику задач',
    description: 'Звірити прострочені задачі, виконання і найближчі дедлайни.',
    category: 'Тестування',
    priority: 'low',
    deadline: '2026-05-02',
    completed: false
  }
];

const PRIORITY_ORDER = {
  high: 3,
  medium: 2,
  low: 1
};

function normalizeTask(task) {
  return {
    id: Number(task.id),
    title: String(task.title ?? '').trim(),
    description: String(task.description ?? '').trim(),
    category: String(task.category ?? '').trim() || 'Без категорії',
    priority: task.priority ?? 'medium',
    deadline: String(task.deadline ?? ''),
    completed: Boolean(task.completed)
  };
}

function loadTasks() {
  if (typeof window === 'undefined') {
    return DEFAULT_TASKS;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return DEFAULT_TASKS;
  }

  try {
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return DEFAULT_TASKS;
    }

    return parsed.map(normalizeTask);
  } catch {
    return DEFAULT_TASKS;
  }
}

function isOverdue(task, todayStamp) {
  return !task.completed && task.deadline && task.deadline < todayStamp;
}

export const useTaskStore = defineStore('taskStore', () => {
  const tasks = ref(loadTasks());

  const todayStamp = computed(() => new Date().toISOString().slice(0, 10));
  const activeTasks = computed(() => tasks.value.filter((task) => !task.completed));
  const completedTasks = computed(() => tasks.value.filter((task) => task.completed));
  const overdueTasks = computed(() =>
    tasks.value.filter((task) => isOverdue(task, todayStamp.value))
  );
  const categoryCounts = computed(() =>
    tasks.value.reduce((accumulator, task) => {
      const key = task.category || 'Без категорії';
      accumulator[key] = (accumulator[key] ?? 0) + 1;
      return accumulator;
    }, {})
  );
  const statusBreakdown = computed(() => ({
    total: tasks.value.length,
    active: activeTasks.value.length,
    completed: completedTasks.value.length,
    overdue: overdueTasks.value.length
  }));
  const upcomingDeadlines = computed(() => {
    const now = new Date();
    const limit = new Date();
    limit.setDate(now.getDate() + 3);

    return tasks.value
      .filter((task) => {
        if (task.completed || !task.deadline) {
          return false;
        }

        const deadline = new Date(`${task.deadline}T23:59:59`);
        return deadline >= now && deadline <= limit;
      })
      .slice()
      .sort((first, second) => first.deadline.localeCompare(second.deadline));
  });
  const completionProgress = computed(() => {
    if (!tasks.value.length) {
      return 0;
    }

    return Math.round((completedTasks.value.length / tasks.value.length) * 100);
  });

  function addTask(taskData) {
    tasks.value.unshift(
      normalizeTask({
        ...taskData,
        id: Date.now()
      })
    );
  }

  function updateTask(id, taskData) {
    const index = tasks.value.findIndex((task) => task.id === Number(id));

    if (index === -1) {
      return false;
    }

    tasks.value[index] = normalizeTask({
      ...tasks.value[index],
      ...taskData,
      id: Number(id)
    });

    return true;
  }

  function deleteTask(id) {
    const index = tasks.value.findIndex((task) => task.id === Number(id));

    if (index === -1) {
      return false;
    }

    tasks.value.splice(index, 1);
    return true;
  }

  function toggleTaskCompletion(id) {
    const task = tasks.value.find((item) => item.id === Number(id));

    if (!task) {
      return false;
    }

    task.completed = !task.completed;
    return true;
  }

  function getTaskById(id) {
    return tasks.value.find((task) => task.id === Number(id)) ?? null;
  }

  function getPriorityWeight(priority) {
    return PRIORITY_ORDER[priority] ?? 0;
  }

  watch(
    tasks,
    (value) => {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
      }
    },
    { deep: true }
  );

  return {
    tasks,
    activeTasks,
    completedTasks,
    overdueTasks,
    categoryCounts,
    statusBreakdown,
    upcomingDeadlines,
    completionProgress,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
    getTaskById,
    getPriorityWeight
  };
});
