<template>
  <div class="shell">
    <header class="topbar">
      <div>
        <p class="eyebrow">Поглиблене вивчення JavaScript</p>
        <h1>TaskFlow Manager</h1>
      </div>

      <nav class="nav">
        <RouterLink to="/" class="nav-link">Задачі</RouterLink>
        <RouterLink to="/tasks/new" class="nav-link">Нова задача</RouterLink>
        <RouterLink to="/stats" class="nav-link">Статистика</RouterLink>
      </nav>
    </header>

    <main class="page-frame">
      <RouterView v-slot="{ Component }">
        <Transition name="route-fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>
  </div>
</template>
