<script setup>
import { computed } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';

import { useTaskStore } from '../stores/taskStore';

const route = useRoute();
const router = useRouter();
const store = useTaskStore();

const task = computed(() => store.getTaskById(route.params.id));

function removeTask() {
  if (!task.value) {
    router.push('/');
    return;
  }

  store.deleteTask(task.value.id);
  router.push('/');
}
</script>

<template>
  <section class="page">
    <div v-if="task" class="detail-layout">
      <div class="page-head">
        <div>
          <p class="eyebrow">Деталі задачі</p>
          <h2>{{ task.title }}</h2>
        </div>

        <div class="action-row">
          <RouterLink class="secondary-button" to="/">Назад до списку</RouterLink>
          <RouterLink class="primary-button" :to="`/tasks/${task.id}/edit`">Редагувати</RouterLink>
        </div>
      </div>

      <article class="panel detail-card">
        <dl class="detail-grid">
          <div>
            <dt>Опис</dt>
            <dd>{{ task.description || 'Опис відсутній.' }}</dd>
          </div>
          <div>
            <dt>Категорія</dt>
            <dd>{{ task.category }}</dd>
          </div>
          <div>
            <dt>Пріоритет</dt>
            <dd>{{ task.priority }}</dd>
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

        <div class="action-row">
          <button class="ghost-button" @click="store.toggleTaskCompletion(task.id)">
            {{ task.completed ? 'Повернути в активні' : 'Позначити виконаною' }}
          </button>
          <button class="danger-button" @click="removeTask">Видалити задачу</button>
        </div>
      </article>
    </div>

    <div v-else class="panel empty-state">
      <h2>Задачу не знайдено</h2>
      <p>Перевірте адресу або поверніться до списку задач.</p>
      <RouterLink class="primary-button" to="/">На головну</RouterLink>
    </div>
  </section>
</template>
