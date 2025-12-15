import React, { useState, useMemo, useEffect } from 'react';

// Utility for managing data in Local Storage
const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item) {
        return JSON.parse(item);
      }
      return typeof initialValue === 'function' ? initialValue() : initialValue;
    } catch (error) {
      console.error("Error reading localStorage key " + key + ":", error);
      return typeof initialValue === 'function' ? initialValue() : initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error("Error setting localStorage key " + key + ":", error);
    }
  };
  return [storedValue, setValue];
};

// --- CORE DATA STRUCTURES (Initial Mock Data) ---
const initialAuthors = [
  { id: 'auth-1', name: 'Jane Austen' },
  { id: 'auth-2', name: 'George Orwell' },
];
const initialCategories = [
  { id: 'cat-1', name: 'Fiction' },
  { id: 'cat-2', name: 'Dystopian' },
  { id: 'cat-3', name: 'Classic' },
];

// --- APP COMPONENT ---
function App() {
  const [books, setBooks] = useLocalStorage('bookshelf_books', []);
  const [authors, setAuthors] = useLocalStorage('bookshelf_authors', () => initialAuthors);
  const [categories, setCategories] = useLocalStorage('bookshelf_categories', () => initialCategories);
  
  // 🔥 BACKEND CONNECTION - FIXED (no refresh loop)
  useEffect(() => {
    console.log('🔄 Loading authors from backend...');
    fetch('http://localhost:3800/authors')
      .then(r => {
        console.log('📡 Backend response:', r.status);
        if (r.ok) return r.json();
        throw new Error(`Status: ${r.status}`);
      })
      .then(data => {
        if (data && data.length > 0) {
          console.log('✅ Loaded', data.length, 'authors from backend');
          // Update state directly
          setAuthors(data);
          // Also update localStorage
          localStorage.setItem('bookshelf_authors', JSON.stringify(data));
        } else {
          console.log('📭 Backend returned empty, using local data');
        }
      })
      .catch(err => console.log('⚠️ Using local data:', err.message));
  }, []);
  
  const [isManagerOpen, setIsManagerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('Books');
  const [editingItem, setEditingItem] = useState(null);
  const [filterCategory, setFilterCategory] = useState(null);
  const [sortBy, setSortBy] = useState('title');

  const handleSaveItem = (type, item) => {
    const setters = {
      Books: setBooks,
      Authors: setAuthors,
      Categories: setCategories,
    };
    
    setters[type](prevItems => {
      if (item.id) {
        return prevItems.map(i => (i.id === item.id ? item : i));
      } else {
        return [...prevItems, { 
          ...item, 
          id: `${type.toLowerCase()}-${Date.now()}`,
          dateAdded: type === 'Books' ? new Date().toISOString() : undefined 
        }];
      }
    });
    setEditingItem(null);
  };

  const handleDeleteItem = (type, id) => {
    const setters = {
      Books: setBooks,
      Authors: setAuthors,
      Categories: setCategories,
    }[type];
    
    setters(prevItems => prevItems.filter(i => i.id !== id));
  };
  
  const filteredBooks = useMemo(() => {
    let list = books;
    
    if (filterCategory) {
      list = list.filter(book => book.categoryId === filterCategory);
    }

    return list.slice().sort((a, b) => {
      let aVal, bVal;
      
      if (sortBy === 'dateAdded') {
        return new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime();
      } else if (sortBy === 'authorName') {
        aVal = authors.find(auth => auth.id === a.authorId)?.name || '';
        bVal = authors.find(auth => auth.id === b.authorId)?.name || '';
      } else {
        aVal = a.title;
        bVal = b.title;
      }
      
      if (typeof aVal === 'string') {
        return aVal.localeCompare(bVal);
      }
      return 0; 
    });
  }, [books, filterCategory, sortBy, authors]);

  const ManagerModal = ({ itemType, item, onClose, onSave, onDelete }) => {
    const isBook = itemType === 'Books';
    const [name, setName] = useState(item?.name || item?.title || '');
    const [authorId, setAuthorId] = useState(item?.authorId || authors[0]?.id || '');
    const [categoryId, setCategoryId] = useState(item?.categoryId || categories[0]?.id || '');

    const handleSave = () => {
      if (!name.trim()) return;

      let savedItem;
      if (isBook) {
        savedItem = { 
          id: item?.id, 
          title: name, 
          authorId, 
          categoryId, 
          dateAdded: item?.dateAdded
        };
      } else {
        savedItem = { id: item?.id, name };
      }
      onSave(itemType, savedItem);
    };

    return (
      <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex justify-center items-center p-4 z-50">
        <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-lg">
          <h2 className="text-2xl font-bold text-indigo-700 mb-4 border-b pb-2">
            {item ? 'Edit' : 'Add'} {itemType.slice(0, -1)}
          </h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-600 mb-1">
              {isBook ? 'Title' : 'Name'}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg"
              required
            />
          </div>

          {isBook && (
            <>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-600 mb-1">Author</label>
                <select
                  value={authorId}
                  onChange={(e) => setAuthorId(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg"
                  required
                  disabled={authors.length === 0}
                >
                  {authors.length === 0 ? (
                    <option value="">No Authors Available</option>
                  ) : (
                    authors.map(a => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))
                  )}
                </select>
                {authors.length === 0 && <p className="text-red-500 text-xs mt-1">Please add an Author first.</p>}
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-600 mb-1">Category</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg"
                  required
                  disabled={categories.length === 0}
                >
                  {categories.length === 0 ? (
                    <option value="">No Categories Available</option>
                  ) : (
                    categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))
                  )}
                </select>
                {categories.length === 0 && <p className="text-red-500 text-xs mt-1">Please add a Category first.</p>}
              </div>
            </>
          )}

          <div className="flex justify-between items-center mt-6 pt-4 border-t">
            <div className="space-x-2">
              <button
                onClick={handleSave}
                disabled={!name.trim() || (isBook && (!authorId || !categoryId))}
                className="bg-indigo-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50"
              >
                Save {itemType.slice(0, -1)}
              </button>
              <button
                onClick={onClose}
                className="bg-gray-300 text-gray-800 px-5 py-2 rounded-lg font-semibold hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
            {item && (
              <button
                onClick={() => {
                  onDelete(itemType, item.id);
                  onClose();
                }}
                className="bg-red-500 text-white px-5 py-2 rounded-lg font-semibold hover:bg-red-600"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  const ManagerView = ({ type, data, onEdit, onAdd }) => {
    const singularType = type.slice(0, -1); 

    return (
      <div className="p-4 border border-gray-200 rounded-xl bg-gray-50">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-700">{type} Management</h3>
          <button
            onClick={() => onAdd({ type })}
            className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700"
          >
            + Add New {type === 'Categories' ? 'Category' : singularType}
          </button>
        </div>

        {data.length === 0 ? (
          <p className="text-center py-8 text-gray-500">No {type} found. Click above to add one.</p>
        ) : (
          <div className="max-h-96 overflow-y-auto">
            <ul className="space-y-3">
              {data.map((item) => (
                <li key={item.id} className="flex justify-between items-center p-3 bg-white rounded-lg border border-gray-200">
                  <span className="font-medium text-gray-800">{item.name || item.title}</span>
                  <button
                    onClick={() => onEdit({ type, item })}
                    className="text-indigo-600 hover:text-indigo-800 font-medium text-sm"
                  >
                    Edit
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-8">
      <header className="text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-indigo-800 tracking-tight">
          Bookshelf Management
        </h1>
      </header>

      <main className="max-w-7xl mx-auto space-y-8">
        <section className="bg-white p-6 rounded-xl shadow-xl">
          <h2 className="text-xl font-bold text-indigo-700 mb-4 border-b pb-2">View & Filter</h2>
          
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-600 mb-2">Filter by Category</h3>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilterCategory(null)}
                className={`px-4 py-2 text-sm rounded-full ${
                  filterCategory === null
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                All ({books.length})
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setFilterCategory(category.id)}
                  className={`px-4 py-2 text-sm rounded-full ${
                    filterCategory === category.id
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                  }`}
                >
                  {category.name} ({books.filter(b => b.categoryId === category.id).length})
                </button>
              ))}
            </div>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-gray-600 mb-2">Sort By</h3>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSortBy('title')}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  sortBy === 'title' ? 'bg-green-100 text-green-700 font-bold' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                }`}
              >
                Title (A-Z)
              </button>
              <button
                onClick={() => setSortBy('authorName')}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  sortBy === 'authorName' ? 'bg-green-100 text-green-700 font-bold' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                }`}
              >
                Author Name
              </button>
              <button
                onClick={() => setSortBy('dateAdded')}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  sortBy === 'dateAdded' ? 'bg-green-100 text-green-700 font-bold' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                }`}
              >
                Date Added (Newest)
              </button>
            </div>
          </div>
        </section>

        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-3xl font-bold text-gray-700">Books</h2>
            <button
              onClick={() => setIsManagerOpen(true)}
              className="bg-indigo-500 text-white px-5 py-2 rounded-lg font-semibold hover:bg-indigo-600"
            >
              Manage Data
            </button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredBooks.length > 0 ? (
              filteredBooks.map(book => {
                const author = authors.find(a => a.id === book.authorId)?.name || 'Unknown Author';
                const category = categories.find(c => c.id === book.categoryId)?.name || 'Uncategorized';
                
                return (
                  <div 
                    key={book.id} 
                    className="bg-white p-5 rounded-xl shadow-lg border-t-4 border-indigo-400 hover:shadow-xl flex flex-col"
                  >
                    <h3 className="text-xl font-bold text-gray-800 mb-1">{book.title}</h3>
                    <p className="text-indigo-600 font-medium text-sm mb-3">By: {author}</p>
                    
                    <div className="flex justify-between items-center mt-auto pt-3 border-t border-gray-100">
                      <span className="text-xs font-semibold px-3 py-1 bg-gray-200 text-gray-700 rounded-full">
                        {category}
                      </span>
                      <button
                        onClick={() => {
                          setEditingItem({ type: 'Books', item: book });
                        }}
                        className="text-sm text-indigo-500 hover:text-indigo-700 font-medium p-1"
                      >
                        Edit Details
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-center py-10 col-span-full text-gray-500 text-lg bg-white rounded-xl shadow-md">
                No books found matching the current filter.
              </p>
            )}
          </div>
        </section>
      </main>
      
      {isManagerOpen && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex justify-center items-center p-4 z-40">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-3xl font-bold text-indigo-700 mb-6 border-b pb-3">
              Data Management
            </h2>

            <div className="flex border-b mb-6">
              {['Books', 'Authors', 'Categories'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 font-semibold ${
                    activeTab === tab
                      ? 'border-b-4 border-indigo-500 text-indigo-700'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="space-y-6">
              {activeTab === 'Books' && (
                <ManagerView 
                  type="Books" 
                  data={books} 
                  onEdit={(e) => setEditingItem(e)} 
                  onAdd={(e) => setEditingItem(e)}
                />
              )}
              {activeTab === 'Authors' && (
                <ManagerView 
                  type="Authors" 
                  data={authors} 
                  onEdit={(e) => setEditingItem(e)} 
                  onAdd={(e) => setEditingItem(e)}
                />
              )}
              {activeTab === 'Categories' && (
                <ManagerView 
                  type="Categories" 
                  data={categories} 
                  onEdit={(e) => setEditingItem(e)} 
                  onAdd={(e) => setEditingItem(e)}
                />
              )}
            </div>

            <div className="mt-8 pt-4 border-t flex justify-end">
              <button
                onClick={() => setIsManagerOpen(false)}
                className="bg-indigo-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-indigo-700"
              >
                Close Manager
              </button>
            </div>
          </div>
        </div>
      )}

      {editingItem && (
        <ManagerModal
          itemType={editingItem.type}
          item={editingItem.item}
          onClose={() => setEditingItem(null)}
          onSave={handleSaveItem}
          onDelete={handleDeleteItem}
        />
      )}
    </div>
  );
}

export default App;