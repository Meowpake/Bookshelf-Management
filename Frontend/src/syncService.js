import { apiService } from './api';

export const syncService = {
  // Load data from backend on startup
  loadInitialData: async () => {
    try {
      console.log('🔄 Loading data from backend...');
      
      const [authors, categories, books] = await Promise.all([
        apiService.getAuthors().catch(() => []),
        apiService.getCategories().catch(() => []),
        apiService.getBooks().catch(() => []),
      ]);
      
      console.log('✅ Loaded from backend:', { 
        authors: authors?.length || 0, 
        categories: categories?.length || 0, 
        books: books?.length || 0 
      });
      
      // Store in localStorage as backup
      localStorage.setItem('bookshelf_authors', JSON.stringify(authors || []));
      localStorage.setItem('bookshelf_categories', JSON.stringify(categories || []));
      localStorage.setItem('bookshelf_books', JSON.stringify(books || []));
      
      return { 
        authors: authors || [], 
        categories: categories || [], 
        books: books || [] 
      };
    } catch (error) {
      console.error('❌ Failed to load from backend, using localStorage:', error);
      
      // Fallback to localStorage
      return {
        authors: JSON.parse(localStorage.getItem('bookshelf_authors') || '[]'),
        categories: JSON.parse(localStorage.getItem('bookshelf_categories') || '[]'),
        books: JSON.parse(localStorage.getItem('bookshelf_books') || '[]'),
      };
    }
  },

  // Sync item to backend (don't wait for response)
  syncItem: async (type, item) => {
    try {
      console.log(`🔄 Syncing ${type}:`, item);
      
      let result;
      switch(type) {
        case 'Authors':
          if (item.id && item.id.startsWith('auth-')) {
            result = await apiService.createAuthor(item); // Always create new in backend
          } else if (item.id) {
            result = await apiService.updateAuthor(item.id, item);
          } else {
            result = await apiService.createAuthor(item);
          }
          break;
          
        case 'Categories':
          if (item.id && item.id.startsWith('cat-')) {
            result = await apiService.createCategory(item);
          } else if (item.id) {
            result = await apiService.updateCategory(item.id, item);
          } else {
            result = await apiService.createCategory(item);
          }
          break;
          
        case 'Books':
          if (item.id && item.id.startsWith('book-')) {
            result = await apiService.createBook(item);
          } else if (item.id) {
            result = await apiService.updateBook(item.id, item);
          } else {
            result = await apiService.createBook(item);
          }
          break;
          
        default:
          console.warn(`Unknown type: ${type}`);
          return item;
      }
      
      console.log(`✅ Synced ${type}:`, result);
      return result;
    } catch (error) {
      console.error(`❌ Failed to sync ${type} to backend:`, error);
      return item; // Return original item if sync fails
    }
  },

  // Delete from backend
  deleteItem: async (type, id) => {
    try {
      console.log(`🔄 Deleting ${type} with id:`, id);
      
      // Only delete from backend if it's a backend ID (not localstorage ID)
      if (!id.startsWith('auth-') && !id.startsWith('cat-') && !id.startsWith('book-')) {
        switch(type) {
          case 'Authors':
            await apiService.deleteAuthor(id);
            break;
          case 'Categories':
            await apiService.deleteCategory(id);
            break;
          case 'Books':
            await apiService.deleteBook(id);
            break;
        }
        console.log(`✅ Deleted ${type} from backend`);
      } else {
        console.log(`⚠️ Skipping backend delete for local ID: ${id}`);
      }
    } catch (error) {
      console.error(`❌ Failed to delete ${type} from backend:`, error);
    }
  },
};