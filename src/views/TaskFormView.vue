<script setup>
import { computed, reactive, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { useTaskStore } from '../stores/taskStore';

const route = useRoute();
const router = useRouter();
const store = useTaskStore();

const editingTask = computed(() => store.getTaskById(route.params.id));
const isEditMode = computed(() => Boolean(route.params.id));

const form = reactive({
  title: editingTask.value?.title ?? '',
  description: editingTask.value?.description ?? '',
  category: editingTask.value?.category ?? '',
  priority: editingTask.value?.priority ?? 'medium',
  deadline: editingTask.value?.deadline ?? '',
  completed: editingTask.value?.completed ?? false
});

const errors = reactive({
  title: '',
  deadline: ''
});

const minDate = new Date().toISOString().slice(0, 10);

watch(
  editingTask,
  (task) => {
    form.title = task?.title ?? '';
    form.description = task?.description ?? '';
    form.category = task?.category ?? '';
    form.priority = task?.priority ?? 'medium';
    form.deadline = task?.deadline ?? '';
    form.completed = task?.completed ?? false;
  },
  { immediate: true }
);

function validateForm() {
  errors.title = '';
  errors.deadline = '';

  if (!form.title.trim()) {
    errors.title = "Назва задачі є обов'язковою.";
  }

  if (!form.deadline) {
    errors.deadline = 'Вкажіть дедлайн.';
  } else if (!isEditMode.value && form.deadline < minDate) {
    errors.deadline = 'При створенні дедлайн не може бути у минулому.';
  }

  return !errors.title && !errors.deadline;
}

function submitForm() {
  if (!validateForm()) {
    return;
  }

  const payload = {
    title: form.title,
    description: form.description,
    category: form.category,
    priority: form.priority,
    deadline: form.deadline,
    completed: form.completed
  };

  if (isEditMode.value) {
    const updated = store.updateTask(route.params.id, payload);

    if (!updated) {
      router.push({ name: 'not-found' });
      return;
    }

    router.push(`/tasks/${route.params.id}`);
    return;
  }

  store.addTask(payload);
  router.push('/');
}
</script>

<template>
  <section class="page">
    <div class="page-head">
      <div>
        <p class="eyebrow">{{ isEditMode ? 'Редагування' : 'Створення' }}</p>
        <h2>{{ isEditMode ? 'Оновити задачу' : 'Нова задача' }}</h2>
      </div>
    </div>

    <form v-if="!isEditMode || editingTask" class="panel task-form" @submit.prevent="submitForm">
      <label>
        Назва
        <input v-model.trim="form.title" type="text" placeholder="Наприклад, Підготувати звіт" />
        <small v-if="errors.title" class="field-error">{{ errors.title }}</small>
      </label>

      <label>
        Опис
        <textarea
          v-model.trim="form.description"
          rows="4"
          placeholder="Короткий опис задачі"
        />
      </label>

      <label>
        Категорія
        <input v-model.trim="form.category" type="text" placeholder="Навчання, Робота..." />
      </label>

      <div class="form-row">
        <label>
          Пріоритет
          <select v-model="form.priority">
            <option value="high">Високий</option>
            <option value="medium">Середній</option>
            <option value="low">Низький</option>
          </select>
        </label>

        <label>
          Дедлайн
          <input v-model="form.deadline" :min="isEditMode ? undefined : minDate" type="date" />
          <small v-if="errors.deadline" class="field-error">{{ errors.deadline }}</small>
        </label>
      </div>

      <label v-if="isEditMode" class="checkbox-row">
        <input v-model="form.completed" type="checkbox" />
        Позначити як виконану
      </label>

      <div class="action-row">
        <button class="primary-button" type="submit">
          {{ isEditMode ? 'Зберегти зміни' : 'Створити задачу' }}
        </button>
        <button class="ghost-button" type="button" @click="router.back()">Скасувати</button>
      </div>
    </form>

    <div v-else class="panel empty-state">
      <h2>Задачу для редагування не знайдено</h2>
      <p>Можливо, її вже було видалено.</p>
    </div>
  </section>
</template>
