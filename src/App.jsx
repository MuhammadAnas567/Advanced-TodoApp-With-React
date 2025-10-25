import React, { useState, useEffect } from 'react';

export default function AdvancedTodoApp() {
  const [todos, setTodos] = useState(() => {
    const saved = localStorage.getItem('todos');
    return saved ? JSON.parse(saved) : [];
  });
  const [lists, setLists] = useState(() => {
    const saved = localStorage.getItem('lists');
    return saved ? JSON.parse(saved) : ['Personal', 'Work', 'Shopping'];
  });
  const [currentList, setCurrentList] = useState(() => {
    return localStorage.getItem('currentList') || 'Personal';
  });
  const [newTodo, setNewTodo] = useState('');
  const [newListName, setNewListName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });
  const [showAddList, setShowAddList] = useState(false);
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    localStorage.setItem('lists', JSON.stringify(lists));
  }, [lists]);

  useEffect(() => {
    localStorage.setItem('currentList', currentList);
  }, [currentList]);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  const addTodo = () => {
    if (newTodo.trim()) {
      setTodos([...todos, {
        id: Date.now(),
        text: newTodo,
        completed: false,
        list: currentList,
        priority: priority,
        dueDate: dueDate,
        createdAt: new Date().toISOString()
      }]);
      setNewTodo('');
      setPriority('medium');
      setDueDate('');
    }
  };

  const toggleTodo = (id) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const startEdit = (todo) => {
    setEditingId(todo.id);
    setEditText(todo.text);
  };

  const saveEdit = () => {
    setTodos(todos.map(todo =>
      todo.id === editingId ? { ...todo, text: editText } : todo
    ));
    setEditingId(null);
    setEditText('');
  };

  const addList = () => {
    if (newListName.trim() && !lists.includes(newListName)) {
      setLists([...lists, newListName]);
      setNewListName('');
      setShowAddList(false);
    }
  };

  const deleteList = (listName) => {
    if (lists.length > 1) {
      setLists(lists.filter(l => l !== listName));
      setTodos(todos.filter(t => t.list !== listName));
      if (currentList === listName) {
        setCurrentList(lists[0]);
      }
    }
  };

  const filteredTodos = todos
    .filter(todo => todo.list === currentList)
    .filter(todo => todo.text.toLowerCase().includes(searchTerm.toLowerCase()))
    .filter(todo => filterPriority === 'all' || todo.priority === filterPriority)
    .filter(todo => {
      if (filterStatus === 'all') return true;
      if (filterStatus === 'active') return !todo.completed;
      if (filterStatus === 'completed') return todo.completed;
      return true;
    });

  const stats = {
    total: filteredTodos.length,
    completed: filteredTodos.filter(t => t.completed).length,
    active: filteredTodos.filter(t => !t.completed).length
  };

  const priorityColors = {
    high: darkMode ? 'bg-red-600' : 'bg-red-500',
    medium: darkMode ? 'bg-yellow-600' : 'bg-yellow-500',
    low: darkMode ? 'bg-green-600' : 'bg-green-500'
  };

  const isOverdue = (date) => {
    if (!date) return false;
    return new Date(date) < new Date() && new Date(date).toDateString() !== new Date().toDateString();
  };

  return (
    <div className={`min-h-screen transition-all duration-300 ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-purple-100 via-pink-50 to-blue-100'}`}>
      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        .animate-slide-in { animation: slideIn 0.3s ease-out; }
        .animate-pulse-slow { animation: pulse 2s infinite; }
        .glass {
          background: ${darkMode ? 'rgba(31, 41, 55, 0.7)' : 'rgba(255, 255, 255, 0.7)'};
          backdrop-filter: blur(10px);
          border: 1px solid ${darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.5)'};
        }
        input, select, button {
          position: relative;
          z-index: 10;
        }
        .gradient-border {
          position: relative;
          background: ${darkMode ? '#1f2937' : 'white'};
        }
        .gradient-border::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: inherit;
          padding: 2px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
        }
      `}</style>

      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8 animate-slide-in">
          <div>
            <h1 className="text-4xl sm:text-5xl font-extrabold mb-2 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent">
              ✨ Advanced Todo
            </h1>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Organize your life beautifully
            </p>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-4 rounded-2xl shadow-lg transform hover:scale-110 transition-all duration-300 ${
              darkMode ? 'bg-yellow-500 text-gray-900' : 'bg-gray-800 text-yellow-400'
            }`}
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 animate-slide-in">
          <div className={`glass p-6 rounded-2xl shadow-xl transform hover:scale-105 transition-all duration-300`}>
            <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              {stats.total}
            </div>
            <div className={`text-sm mt-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'} font-medium`}>
              📋 Total Tasks
            </div>
          </div>
          <div className={`glass p-6 rounded-2xl shadow-xl transform hover:scale-105 transition-all duration-300`}>
            <div className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
              {stats.completed}
            </div>
            <div className={`text-sm mt-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'} font-medium`}>
              ✅ Completed
            </div>
          </div>
          <div className={`glass p-6 rounded-2xl shadow-xl transform hover:scale-105 transition-all duration-300`}>
            <div className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
              {stats.active}
            </div>
            <div className={`text-sm mt-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'} font-medium`}>
              🔥 Active
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Lists Sidebar */}
          <div className={`glass p-6 rounded-2xl shadow-xl animate-slide-in`}>
            <h2 className={`text-2xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
              📁 Lists
            </h2>
            <div className="space-y-3 mb-6">
              {lists.map(list => (
                <div key={list} className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentList(list)}
                    className={`flex-1 p-3 rounded-xl text-left font-medium transition-all duration-300 transform hover:scale-105 ${
                      currentList === list
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                        : darkMode ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {list}
                  </button>
                  {lists.length > 1 && (
                    <button
                      onClick={() => deleteList(list)}
                      className={`p-3 rounded-xl transition-all duration-300 transform hover:scale-110 ${
                        darkMode ? 'bg-gray-800 hover:bg-red-600' : 'bg-white hover:bg-red-100'
                      }`}
                    >
                      🗑️
                    </button>
                  )}
                </div>
              ))}
            </div>
            {showAddList ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addList()}
                  placeholder="List name"
                  className={`flex-1 p-3 rounded-xl border-2 focus:outline-none focus:ring-2 focus:ring-purple-600 ${
                    darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'
                  }`}
                />
                <button onClick={addList} className="p-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors">
                  ✓
                </button>
                <button onClick={() => setShowAddList(false)} className="p-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors">
                  ✕
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAddList(true)}
                className="w-full p-4 border-2 border-dashed rounded-xl transition-all duration-300 transform hover:scale-105 hover:border-purple-600"
                style={{ borderColor: darkMode ? '#4b5563' : '#d1d5db' }}
              >
                <span className="text-3xl">➕</span>
              </button>
            )}
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Add Todo */}
            <div className={`glass p-6 rounded-2xl shadow-xl gradient-border animate-slide-in`}>
              <input
                type="text"
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addTodo()}
                placeholder="✏️ What needs to be done?"
                className={`w-full p-4 rounded-xl border-2 mb-4 text-lg focus:outline-none focus:ring-2 focus:ring-purple-600 transition-all ${
                  darkMode ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-200 text-gray-900'
                }`}
              />
              <div className="flex gap-3 flex-wrap items-center">
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className={`px-4 py-3 rounded-xl border-2 font-medium focus:outline-none focus:ring-2 focus:ring-purple-600 ${
                    darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'
                  }`}
                >
                  <option value="low">🟢 Low Priority</option>
                  <option value="medium">🟡 Medium Priority</option>
                  <option value="high">🔴 High Priority</option>
                </select>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className={`px-4 py-3 rounded-xl border-2 focus:outline-none focus:ring-2 focus:ring-purple-600 ${
                    darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'
                  }`}
                />
                <button
                  onClick={addTodo}
                  className="ml-auto px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-xl hover:from-purple-700 hover:to-pink-700 transform hover:scale-105 transition-all duration-300 shadow-lg"
                >
                  ➕ Add Task
                </button>
              </div>
            </div>

            {/* Search and Filters */}
            <div className={`glass p-6 rounded-2xl shadow-xl animate-slide-in`}>
              <div className="flex gap-3 flex-wrap">
                <div className="flex-1 relative min-w-[200px]">
                  <span className="absolute left-4 top-4 text-xl">🔍</span>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search tasks..."
                    className={`w-full pl-12 pr-4 py-3 rounded-xl border-2 focus:outline-none focus:ring-2 focus:ring-purple-600 transition-all ${
                      darkMode ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-500' : 'bg-white border-gray-200 text-gray-900'
                    }`}
                  />
                </div>
                <select
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value)}
                  className={`px-4 py-3 rounded-xl border-2 font-medium focus:outline-none focus:ring-2 focus:ring-purple-600 ${
                    darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'
                  }`}
                >
                  <option value="all">All Priorities</option>
                  <option value="high">🔴 High</option>
                  <option value="medium">🟡 Medium</option>
                  <option value="low">🟢 Low</option>
                </select>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className={`px-4 py-3 rounded-xl border-2 font-medium focus:outline-none focus:ring-2 focus:ring-purple-600 ${
                    darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'
                  }`}
                >
                  <option value="all">All Status</option>
                  <option value="active">⚡ Active</option>
                  <option value="completed">✅ Completed</option>
                </select>
              </div>
            </div>

            {/* Todos List */}
            <div className="space-y-4">
              {filteredTodos.length === 0 ? (
                <div className={`glass p-12 rounded-2xl shadow-xl text-center animate-slide-in`}>
                  <div className="text-6xl mb-4 animate-pulse-slow">📝</div>
                  <p className={`text-xl font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    No tasks found. Add one to get started!
                  </p>
                </div>
              ) : (
                filteredTodos.map(todo => (
                  <div
                    key={todo.id}
                    className={`glass p-5 rounded-2xl shadow-xl transition-all duration-300 transform hover:scale-[1.02] animate-slide-in ${
                      todo.completed ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <button
                        onClick={() => toggleTodo(todo.id)}
                        className={`mt-1 w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-all duration-300 transform hover:scale-110 ${
                          todo.completed
                            ? 'bg-green-600 border-green-600'
                            : darkMode ? 'border-gray-600 hover:border-green-600' : 'border-gray-300 hover:border-green-600'
                        }`}
                      >
                        {todo.completed && <span className="text-white font-bold">✓</span>}
                      </button>
                      
                      <div className="flex-1">
                        {editingId === todo.id ? (
                          <input
                            type="text"
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && saveEdit()}
                            className={`w-full p-3 rounded-xl border-2 focus:outline-none focus:ring-2 focus:ring-purple-600 ${
                              darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'
                            }`}
                          />
                        ) : (
                          <div>
                            <p className={`text-lg font-medium ${todo.completed ? 'line-through' : ''} ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                              {todo.text}
                            </p>
                            <div className="flex gap-2 mt-3 flex-wrap items-center">
                              <span className={`px-3 py-1 rounded-full text-xs font-bold text-white ${priorityColors[todo.priority]} shadow-md`}>
                                {todo.priority === 'high' ? '🔴' : todo.priority === 'medium' ? '🟡' : '🟢'} {todo.priority.toUpperCase()}
                              </span>
                              {todo.dueDate && (
                                <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-md ${
                                  isOverdue(todo.dueDate)
                                    ? 'bg-red-100 text-red-800'
                                    : darkMode ? 'bg-blue-900 text-blue-200' : 'bg-blue-100 text-blue-800'
                                }`}>
                                  {isOverdue(todo.dueDate) ? '⚠️' : '📅'}
                                  {new Date(todo.dueDate).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2">
                        {editingId === todo.id ? (
                          <>
                            <button 
                              onClick={saveEdit} 
                              className="p-2 text-green-600 hover:bg-green-100 rounded-xl transition-all transform hover:scale-110"
                            >
                              <span className="text-xl">✓</span>
                            </button>
                            <button 
                              onClick={() => setEditingId(null)} 
                              className="p-2 text-red-600 hover:bg-red-100 rounded-xl transition-all transform hover:scale-110"
                            >
                              <span className="text-xl">✕</span>
                            </button>
                          </>
                        ) : (
                          <>
                            <button 
                              onClick={() => startEdit(todo)} 
                              className={`p-2 rounded-xl transition-all transform hover:scale-110 ${
                                darkMode ? 'hover:bg-gray-700' : 'hover:bg-blue-100'
                              }`}
                            >
                              <span className="text-xl">✏️</span>
                            </button>
                            <button 
                              onClick={() => deleteTodo(todo.id)} 
                              className={`p-2 rounded-xl transition-all transform hover:scale-110 ${
                                darkMode ? 'hover:bg-gray-700' : 'hover:bg-red-100'
                              }`}
                            >
                              <span className="text-xl">🗑️</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}