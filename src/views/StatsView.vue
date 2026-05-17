<script setup>
import { storeToRefs } from 'pinia';

import { useTaskStore } from '../stores/taskStore';

const store = useTaskStore();
const { statusBreakdown, categoryCounts, upcomingDeadlines, overdueTasks, completionProgress } =
  storeToRefs(store);
</script>

<template>
  <section class="page">
    <div class="page-head">
      <div>
        <p class="eyebrow">Аналітика</p>
        <h2>Статистика задач</h2>
      </div>
    </div>

    <div class="stats-grid">
      <article class="panel stat-card">
        <span>Усього задач</span>
        <strong>{{ statusBreakdown.total }}</strong>
      </article>
      <article class="panel stat-card">
        <span>Активні</span>
        <strong>{{ statusBreakdown.active }}</strong>
      </article>
      <article class="panel stat-card">
        <span>Виконані</span>
        <strong>{{ statusBreakdown.completed }}</strong>
      </article>
      <article class="panel stat-card alert">
        <span>Прострочені</span>
        <strong>{{ statusBreakdown.overdue }}</strong>
      </article>
    </div>

    <article class="panel progress-card">
      <div class="progress-card__head">
        <h3>Прогрес виконання</h3>
        <strong>{{ completionProgress }}%</strong>
      </div>
      <div class="progress-track">
        <div class="progress-value" :style="{ width: `${completionProgress}%` }"></div>
      </div>
    </article>

    <div class="stats-columns">
      <article class="panel">
        <h3>Задачі за категоріями</h3>
        <ul class="plain-list">
          <li v-for="(count, category) in categoryCounts" :key="category">
            <span>{{ category }}</span>
            <strong>{{ count }}</strong>
          </li>
        </ul>
      </article>

      <article class="panel">
        <h3>Найближчі дедлайни (3 дні)</h3>
        <ul v-if="upcomingDeadlines.length" class="plain-list">
          <li v-for="task in upcomingDeadlines" :key="task.id">
            <span>{{ task.title }}</span>
            <strong>{{ task.deadline }}</strong>
          </li>
        </ul>
        <p v-else>У найближчі 3 дні задач немає.</p>
      </article>
    </div>

    <article class="panel">
      <h3>Прострочені задачі</h3>
      <ul v-if="overdueTasks.length" class="plain-list">
        <li v-for="task in overdueTasks" :key="task.id">
          <span>{{ task.title }}</span>
          <strong>{{ task.deadline }}</strong>
        </li>
      </ul>
      <p v-else>Прострочених задач немає.</p>
    </article>
  </section>
</template>
