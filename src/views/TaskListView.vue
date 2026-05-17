<script setup>
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';

import { useTaskStore } from '../stores/taskStore';

const store = useTaskStore();

const categoryFilter = ref('');
const priorityFilter = ref('');
const searchQuery = ref('');
const sortBy = ref('deadline');

const categories = computed(() =>
  [...new Set(store.tasks.map((task) => task.category))].sort((a, b) => a.localeCompare(b))
);

const filteredTasks = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();

  return store.tasks
    .filter((task) => !categoryFilter.value || task.category === categoryFilter.value)
    .filter((task) => !priorityFilter.value || task.priority === priorityFilter.value)
    .filter((task) => !query || task.title.toLowerCase().includes(query))
    .slice()
    .sort((first, second) => {
      if (sortBy.value === 'priority') {
        return store.getPriorityWeight(second.priority) - store.getPriorityWeight(first.priority);
      }

      return first.deadline.localeCompare(second.deadline);
    });
});

function isOverdue(task) {
  return !task.completed && task.deadline < new Date().toISOString().slice(0, 10);
}

function priorityLabel(priority) {
  return {
    low: 'Низький',
    medium: 'Середній',
    high: 'Високий'
  }[priority] ?? priority;
}
</script>

<template>
  <section class="page">
    <div class="page-head">
      <div>
        <p class="eyebrow">Список задач</p>
        <h2>Усі задачі</h2>
      </div>

      <RouterLink class="primary-button" to="/tasks/new">Створити задачу</RouterLink>
    </div>

    <div class="panel filters">
      <label>
        Категорія
        <select v-model="categoryFilter">
          <option value="">Усі</option>
          <option v-for="category in categories" :key="category" :value="category">
            {{ category }}
          </option>
        </select>
      </label>

      <label>
        Пріоритет
        <select v-model="priorityFilter">
          <option value="">Усі</option>
          <option value="high">Високий</option>
          <option value="medium">Середній</option>
          <option value="low">Низький</option>
        </select>
      </label>

      <label>
        Пошук
        <input v-model.trim="searchQuery" type="search" placeholder="Назва задачі" />
      </label>

      <label>
        Сортування
        <select v-model="sortBy">
          <option value="deadline">За дедлайном</option>
          <option value="priority">За пріоритетом</option>
        </select>
      </label>
    </div>

    <div v-if="filteredTasks.length" class="task-grid">
      <article
        v-for="task in filteredTasks"
        :key="task.id"
        class="task-card"
        :class="{ overdue: isOverdue(task), done: task.completed }"
      >
        <div class="task-card__top">
          <span class="badge" :class="task.priority">{{ priorityLabel(task.priority) }}</span>
          <button class="ghost-button" @click="store.toggleTaskCompletion(task.id)">
            {{ task.completed ? 'Позначити активною' : 'Позначити виконаною' }}
          </button>
        </div>

        <h3>{{ task.title }}</h3>
        <p>{{ task.description || 'Опис не вказано.' }}</p>

        <dl class="task-meta">
          <div>
            <dt>Категорія</dt>
            <dd>{{ task.category }}</dd>
          </div>
          <div>
            <dt>Дедлайн</dt>
            <dd>{{ task.deadline }}</dd>
          </div>
          <div>
            <dt>Статус</dt>
            <dd>{{ task.completed ? 'Виконано' : 'Активна' }}</dd>
          </div>
        </dl>

        <RouterLink class="secondary-link" :to="`/tasks/${task.id}`">Переглянути деталі</RouterLink>
      </article>
    </div>

    <div v-else class="empty-state panel">
      <h3>Задач не знайдено</h3>
      <p>Змініть фільтри або створіть нову задачу.</p>
    </div>
  </section>
</template>
