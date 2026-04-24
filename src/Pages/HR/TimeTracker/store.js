const STORAGE_KEY = 'hrms_time_tracker_data';

const DEFAULT_DATA = {
  categories: [
    {
      id: 'cat-general',
      name: 'General',
      subcategories: ['General Work'],
    },
  ],
  tasks: [],
};

const createId = (prefix) => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

export const loadTimeTrackerData = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_DATA;

    const parsed = JSON.parse(raw);
    return {
      categories: Array.isArray(parsed.categories) ? parsed.categories : DEFAULT_DATA.categories,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : DEFAULT_DATA.tasks,
    };
  } catch (error) {
    console.error('Failed to read time tracker data:', error);
    return DEFAULT_DATA;
  }
};

export const saveTimeTrackerData = (data) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const addCategory = (name) => {
  const trimmed = name.trim();
  if (!trimmed) {
    return { ok: false, message: 'Category name is required.' };
  }

  const data = loadTimeTrackerData();
  const exists = data.categories.some(
    (cat) => cat.name.toLowerCase() === trimmed.toLowerCase()
  );

  if (exists) {
    return { ok: false, message: 'Category already exists.' };
  }

  const nextData = {
    ...data,
    categories: [...data.categories, { id: createId('cat'), name: trimmed, subcategories: [] }],
  };

  saveTimeTrackerData(nextData);
  return { ok: true, data: nextData };
};

export const addSubcategory = (categoryId, subcategoryName) => {
  const trimmed = subcategoryName.trim();
  if (!categoryId) {
    return { ok: false, message: 'Please select a category.' };
  }

  if (!trimmed) {
    return { ok: false, message: 'Subcategory name is required.' };
  }

  const data = loadTimeTrackerData();
  const category = data.categories.find((cat) => cat.id === categoryId);

  if (!category) {
    return { ok: false, message: 'Selected category was not found.' };
  }

  const exists = category.subcategories.some(
    (sub) => sub.toLowerCase() === trimmed.toLowerCase()
  );

  if (exists) {
    return { ok: false, message: 'Subcategory already exists in selected category.' };
  }

  const nextData = {
    ...data,
    categories: data.categories.map((cat) =>
      cat.id === categoryId
        ? { ...cat, subcategories: [...cat.subcategories, trimmed] }
        : cat
    ),
  };

  saveTimeTrackerData(nextData);
  return { ok: true, data: nextData };
};

export const addTask = (taskPayload) => {
  const data = loadTimeTrackerData();
  const nextTask = {
    id: createId('task'),
    ...taskPayload,
  };

  const nextData = {
    ...data,
    tasks: [...data.tasks, nextTask],
  };

  saveTimeTrackerData(nextData);
  return { ok: true, data: nextData };
};

export const updateCategory = (categoryId, categoryName) => {
  const trimmed = categoryName.trim();
  if (!categoryId) {
    return { ok: false, message: 'Category id is required.' };
  }
  if (!trimmed) {
    return { ok: false, message: 'Category name is required.' };
  }

  const data = loadTimeTrackerData();
  const category = data.categories.find((cat) => cat.id === categoryId);
  if (!category) {
    return { ok: false, message: 'Selected category was not found.' };
  }

  const exists = data.categories.some(
    (cat) => cat.id !== categoryId && cat.name.toLowerCase() === trimmed.toLowerCase()
  );
  if (exists) {
    return { ok: false, message: 'Category already exists.' };
  }

  const nextData = {
    ...data,
    categories: data.categories.map((cat) =>
      cat.id === categoryId ? { ...cat, name: trimmed } : cat
    ),
    tasks: data.tasks.map((task) =>
      task.categoryId === categoryId ? { ...task, categoryName: trimmed } : task
    ),
  };

  saveTimeTrackerData(nextData);
  return { ok: true, data: nextData };
};

export const deleteCategory = (categoryId) => {
  if (!categoryId) {
    return { ok: false, message: 'Category id is required.' };
  }

  const data = loadTimeTrackerData();
  const category = data.categories.find((cat) => cat.id === categoryId);
  if (!category) {
    return { ok: false, message: 'Selected category was not found.' };
  }

  const nextData = {
    ...data,
    categories: data.categories.filter((cat) => cat.id !== categoryId),
    tasks: data.tasks.filter((task) => task.categoryId !== categoryId),
  };

  saveTimeTrackerData(nextData);
  return { ok: true, data: nextData };
};

export const updateSubcategory = (categoryId, oldSubcategoryName, newSubcategoryName) => {
  const oldTrimmed = oldSubcategoryName.trim();
  const newTrimmed = newSubcategoryName.trim();

  if (!categoryId) {
    return { ok: false, message: 'Please select a category.' };
  }
  if (!oldTrimmed || !newTrimmed) {
    return { ok: false, message: 'Subcategory name is required.' };
  }

  const data = loadTimeTrackerData();
  const category = data.categories.find((cat) => cat.id === categoryId);
  if (!category) {
    return { ok: false, message: 'Selected category was not found.' };
  }

  const oldExists = category.subcategories.some(
    (sub) => sub.toLowerCase() === oldTrimmed.toLowerCase()
  );
  if (!oldExists) {
    return { ok: false, message: 'Selected subcategory was not found.' };
  }

  const duplicate = category.subcategories.some(
    (sub) => sub.toLowerCase() === newTrimmed.toLowerCase() && sub.toLowerCase() !== oldTrimmed.toLowerCase()
  );
  if (duplicate) {
    return { ok: false, message: 'Subcategory already exists in selected category.' };
  }

  const nextData = {
    ...data,
    categories: data.categories.map((cat) => {
      if (cat.id !== categoryId) return cat;
      return {
        ...cat,
        subcategories: cat.subcategories.map((sub) =>
          sub.toLowerCase() === oldTrimmed.toLowerCase() ? newTrimmed : sub
        ),
      };
    }),
    tasks: data.tasks.map((task) =>
      task.categoryId === categoryId && task.subcategory?.toLowerCase() === oldTrimmed.toLowerCase()
        ? { ...task, subcategory: newTrimmed }
        : task
    ),
  };

  saveTimeTrackerData(nextData);
  return { ok: true, data: nextData };
};

export const deleteSubcategory = (categoryId, subcategoryName) => {
  const trimmed = subcategoryName.trim();

  if (!categoryId) {
    return { ok: false, message: 'Please select a category.' };
  }
  if (!trimmed) {
    return { ok: false, message: 'Subcategory name is required.' };
  }

  const data = loadTimeTrackerData();
  const category = data.categories.find((cat) => cat.id === categoryId);
  if (!category) {
    return { ok: false, message: 'Selected category was not found.' };
  }

  const nextData = {
    ...data,
    categories: data.categories.map((cat) => {
      if (cat.id !== categoryId) return cat;
      return {
        ...cat,
        subcategories: cat.subcategories.filter(
          (sub) => sub.toLowerCase() !== trimmed.toLowerCase()
        ),
      };
    }),
    tasks: data.tasks.filter(
      (task) => !(task.categoryId === categoryId && task.subcategory?.toLowerCase() === trimmed.toLowerCase())
    ),
  };

  saveTimeTrackerData(nextData);
  return { ok: true, data: nextData };
};
