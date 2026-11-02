/**
 * PERSONALIZED AI TASK DASHBOARD
 * Core JavaScript Logic (DOM, Event Handling, LocalStorage, Timers)
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. Quản lý trạng thái (State) & DOM Selectors
  // ==========================================
  let tasks = [];
  let currentFilter = 'all';
  let searchQuery = '';

  // DOM Elements
  const taskForm = document.getElementById('taskForm');
  const taskInput = document.getElementById('taskInput');
  const prioritySelect = document.getElementById('prioritySelect');
  const taskList = document.getElementById('taskList');
  const emptyState = document.getElementById('emptyState');
  const footerTaskCount = document.getElementById('footerTaskCount');

  // Sidebar & Filter Elements
  const searchInput = document.getElementById('searchInput');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const statTotal = document.getElementById('statTotal');
  const statCompleted = document.getElementById('statCompleted');
  const statRate = document.getElementById('statRate');
  const sidebarToggle = document.getElementById('sidebarToggle');
  const dashboardSidebar = document.getElementById('dashboardSidebar');

  // Header Elements
  const realtimeClock = document.getElementById('realtimeClock');
  const themeToggle = document.getElementById('themeToggle');

  // ==========================================
  // 2. Thời gian thực (Header Clock - setInterval)
  // ==========================================
  function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    realtimeClock.textContent = `🕒 ${hours}:${minutes}:${seconds}`;
  }
  updateClock();
  setInterval(updateClock, 1000); // Cập nhật mỗi 1 giây

  // ==========================================
  // 3. Quản lý LocalStorage
  // ==========================================
  function loadTasksFromStorage() {
    try {
      const stored = localStorage.getItem('ai_dashboard_tasks');
      if (stored) {
        tasks = JSON.parse(stored);
      } else {
        // Dữ liệu mẫu ban đầu để giao diện không bị trống
        tasks = [
          { id: '1', title: 'Hoàn thành bài tập Dashboard AI', priority: 'high', completed: false },
          { id: '2', title: 'Ôn tập kiến thức CSS Grid và Flexbox', priority: 'normal', completed: true },
          { id: '3', title: 'Chuẩn bị bài thuyết trình nhóm', priority: 'low', completed: false }
        ];
        saveTasksToStorage();
      }
    } catch (e) {
      console.error('Lỗi khi đọc LocalStorage:', e);
      tasks = [];
    }
  }

  function saveTasksToStorage() {
    try {
      localStorage.setItem('ai_dashboard_tasks', JSON.stringify(tasks));
    } catch (e) {
      console.error('Lỗi khi ghi LocalStorage:', e);
    }
  }

  // ==========================================
  // 4. Render Danh Sách Công Việc (DOM Manipulation)
  // ==========================================
  function renderTasks() {
    // Lọc theo search và filter
    const filteredTasks = tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
      if (currentFilter === 'active') return matchesSearch && !task.completed;
      if (currentFilter === 'completed') return matchesSearch && task.completed;
      return matchesSearch;
    });

    // Xóa danh sách cũ
    taskList.innerHTML = '';

    // Hiển thị trạng thái rỗng nếu không có task
    if (filteredTasks.length === 0) {
      emptyState.style.display = 'block';
    } else {
      emptyState.style.display = 'none';
      filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item priority-${task.priority} ${task.completed ? 'completed' : ''}`;
        li.dataset.id = task.id;

        const priorityLabel = task.priority === 'high' ? 'Quan trọng' : (task.priority === 'low' ? 'Thấp' : 'Bình thường');

        li.innerHTML = `
          <div class="task-content">
            <span class="badge-priority">${priorityLabel}</span>
            <span class="task-text">${escapeHtml(task.title)}</span>
          </div>
          <button class="btn-delete" aria-label="Xóa ${escapeHtml(task.title)}">Xóa</button>
        `;

        taskList.appendChild(li);
      });
    }

    // Cập nhật thống kê và footer
    updateStats();
  }

  function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const rate = total === 0 ? 0 : Math.round((completed / total) * 100);

    footerTaskCount.textContent = total;
    statTotal.textContent = total;
    statCompleted.textContent = completed;
    statRate.textContent = `${rate}%`;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ==========================================
  // 5. Xử lý Thêm Công Việc (Validation & Events)
  // ==========================================
  function handleAddTask() {
    const title = taskInput.value.trim();

    // Thử thách bẫy logic #1: Kiểm tra ô nhập trống
    if (!title) {
      alert('Vui lòng nhập nội dung công việc!');
      taskInput.focus();
      return;
    }

    const newTask = {
      id: Date.now().toString(),
      title: title,
      priority: prioritySelect.value,
      completed: false
    };

    tasks.unshift(newTask); // Đưa công việc mới lên đầu
    saveTasksToStorage();
    renderTasks();

    // Reset input
    taskInput.value = '';
    taskInput.focus();
  }

  taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleAddTask();
  });

  // ==========================================
  // 6. Xử lý Hoàn Thành & Xóa (Event Delegation & Fade Out)
  // ==========================================
  taskList.addEventListener('click', (e) => {
    const taskItem = e.target.closest('.task-item');
    if (!taskItem) return;

    const taskId = taskItem.dataset.id;

    // Xử lý nút Xóa
    if (e.target.classList.contains('btn-delete')) {
      // Hiệu ứng Fade Out
      taskItem.classList.add('fade-out');
      setTimeout(() => {
        tasks = tasks.filter(t => t.id !== taskId);
        saveTasksToStorage();
        renderTasks();
      }, 250); // Khớp thời gian animation CSS
      return;
    }

    // Xử lý Click nội dung để Đánh dấu hoàn thành (Toggle Completed)
    const taskContent = e.target.closest('.task-content');
    if (taskContent) {
      const task = tasks.find(t => t.id === taskId);
      if (task) {
        task.completed = !task.completed;
        saveTasksToStorage();
        renderTasks();
      }
    }
  });

  // ==========================================
  // 7. Bộ Lọc (Filter) & Tìm Kiếm Real-time
  // ==========================================
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderTasks();
    });
  });

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderTasks();
  });

  // ==========================================
  // 8. Chế độ Sáng / Tối (Dark Mode + LocalStorage)
  // ==========================================
  function initTheme() {
    const savedTheme = localStorage.getItem('ai_dashboard_theme');
    if (savedTheme === 'dark') {
      document.body.classList.add('dark-mode');
      updateThemeButton(true);
    }
  }

  function updateThemeButton(isDark) {
    const icon = themeToggle.querySelector('.theme-icon');
    const text = themeToggle.querySelector('.theme-text');
    if (isDark) {
      icon.textContent = '☀️';
      text.textContent = 'Light Mode';
    } else {
      icon.textContent = '🌙';
      text.textContent = 'Dark Mode';
    }
  }

  themeToggle.addEventListener('click', () => {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('ai_dashboard_theme', isDark ? 'dark' : 'light');
    updateThemeButton(isDark);
  });

  // ==========================================
  // 9. Mobile Sidebar Toggle
  // ==========================================
  if (sidebarToggle && dashboardSidebar) {
    sidebarToggle.addEventListener('click', () => {
      dashboardSidebar.classList.toggle('open');
    });

    // Tự động đóng sidebar khi click ra ngoài trên mobile
    document.addEventListener('click', (e) => {
      if (window.innerWidth <= 768) {
        if (!dashboardSidebar.contains(e.target) && !sidebarToggle.contains(e.target)) {
          dashboardSidebar.classList.remove('open');
        }
      }
    });
  }

  // Khởi động ứng dụng
  initTheme();
  loadTasksFromStorage();
  renderTasks();
});

