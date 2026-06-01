/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, createContext, useContext } from 'react';
import { HashRouter as Router, Routes, Route, Link, useNavigate, useParams, Navigate, useLocation } from 'react-router-dom';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { Menu, X, Youtube, Instagram, Linkedin, Facebook, Search, PenTool, LayoutDashboard, UserPlus, Users, Edit, List, Trash2, ChevronRight, ChevronLeft, Sparkles, Mail, Phone, MapPin, CheckCircle, Inbox as InboxIcon, User as UserIcon } from 'lucide-react';

// --- Auth Context ---
interface User {
  id: string;
  username: string;
  password?: string;
  role: 'admin' | 'user';
  avatar?: string;
  name?: string;
}

interface Post {
  id: string;
  title: string;
  category: string;
  body: string;
  author: string;
  authorAvatar: string;
  date: string;
  thumbnail: string;
  isFeatured?: boolean;
}

interface Message {
  id: string;
  name: string;
  email: string;
  message: string;
  date: string;
}

interface AuthContextType {
  user: User | null;
  users: User[];
  login: (username: string, password: string) => boolean;
  logout: () => void;
  signup: (userData: any) => void;
  addUser: (userData: any) => void;
  updateUser: (id: string, userData: any) => void;
  deleteUser: (id: string) => void;
  updateProfile: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

// --- Blog Context ---
interface BlogContextType {
  posts: Post[];
  categories: string[];
  messages: Message[];
  addPost: (post: Omit<Post, 'id' | 'date' | 'author' | 'authorAvatar'>) => void;
  updatePost: (id: string, post: Partial<Post>) => void;
  deletePost: (id: string) => void;
  getPost: (id: string) => Post | undefined;
  addCategory: (name: string) => void;
  deleteCategory: (name: string) => void;
  addMessage: (message: Omit<Message, 'id' | 'date'>) => void;
  deleteMessage: (id: string) => void;
}

const BlogContext = createContext<BlogContextType | null>(null);

const useBlog = () => {
  const context = useContext(BlogContext);
  if (!context) throw new Error("useBlog must be used within BlogProvider");
  return context;
};

const DEFAULT_POSTS: Post[] = [
  {
    id: '1',
    title: 'Exploring the World: A Journey',
    category: 'Travel',
    body: "There's something magical about watching the sun set on the horizon, and taking the time to appreciate the beauty of nature. From the vibrant colors to the peaceful atmosphere, it's a moment that can leave a lasting impression.",
    author: 'BlogAI',
    authorAvatar: 'https://i.pravatar.cc/150?u=admin',
    date: 'June 10, 2022 - 07:23',
    thumbnail: 'https://picsum.photos/seed/blog1/800/500',
    isFeatured: true
  },
  {
    id: '2',
    title: 'Takoyaki: A Delicious Japanese Street Food',
    category: 'Food',
    body: 'Takoyaki is a popular Japanese street food that has become increasingly popular around the world. These savory balls of batter are typically filled with octopus...',
    author: 'Ernest Achiever',
    authorAvatar: 'https://i.pravatar.cc/150?u=user1',
    date: 'Mar 03, 2023 - 16:03',
    thumbnail: 'https://picsum.photos/seed/blog2/400/300'
  }
];

const DEFAULT_CATEGORIES = ['Travel', 'Food', 'Business', 'Art', 'Science', 'Investment'];

const BlogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>(() => {
    const saved = localStorage.getItem('posts');
    return saved ? JSON.parse(saved) : DEFAULT_POSTS;
  });

  const [categories, setCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem('categories');
    return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
  });

  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('messages');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('posts', JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    localStorage.setItem('categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('messages', JSON.stringify(messages));
  }, [messages]);

  const addPost = (postData: Omit<Post, 'id' | 'date' | 'author' | 'authorAvatar'>) => {
    const newPost: Post = {
      ...postData,
      id: Date.now().toString(),
      date: new Date().toLocaleString('en-US', { month: 'short', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }),
      author: user?.username || 'Guest',
      authorAvatar: user?.avatar || 'https://i.pravatar.cc/150?u=guest'
    };
    setPosts([newPost, ...posts]);
  };

  const updatePost = (id: string, postData: Partial<Post>) => {
    setPosts(posts.map(p => p.id === id ? { ...p, ...postData } : p));
  };

  const deletePost = (id: string) => {
    setPosts(posts.filter(p => p.id !== id));
  };

  const getPost = (id: string) => posts.find(p => p.id === id);

  const addCategory = (name: string) => {
    if (!categories.includes(name)) {
      setCategories([...categories, name]);
    }
  };

  const deleteCategory = (name: string) => {
    setCategories(categories.filter(c => c !== name));
  };

  const addMessage = (messageData: Omit<Message, 'id' | 'date'>) => {
    const newMessage: Message = {
      ...messageData,
      id: Date.now().toString(),
      date: new Date().toLocaleString('en-US', { month: 'short', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })
    };
    setMessages([newMessage, ...messages]);
  };

  const deleteMessage = (id: string) => {
    setMessages(messages.filter(m => m.id !== id));
  };

  return (
    <BlogContext.Provider value={{ posts, categories, messages, addPost, updatePost, deletePost, getPost, addCategory, deleteCategory, addMessage, deleteMessage }}>
      {children}
    </BlogContext.Provider>
  );
};

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('users');
    const defaultUsers: User[] = [
      { id: '1', username: 'sai', password: 'sai@123', role: 'admin', name: 'Sai Sundar', avatar: 'https://i.pravatar.cc/150?u=sai' }
    ];
    return saved ? JSON.parse(saved) : defaultUsers;
  });

  useEffect(() => {
    localStorage.setItem('users', JSON.stringify(users));
  }, [users]);

  const login = (username: string, password: string) => {
    const foundUser = users.find(u => u.username === username && u.password === password);
    if (foundUser) {
      const { password, ...userWithoutPassword } = foundUser;
      setUser(userWithoutPassword as User);
      localStorage.setItem('user', JSON.stringify(userWithoutPassword));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const signup = (userData: any) => {
    const newUser: User = { 
      id: Date.now().toString(),
      username: userData.username, 
      password: userData.password,
      role: 'user', 
      name: `${userData.firstName} ${userData.lastName}`,
      avatar: userData.avatar || 'https://i.pravatar.cc/150?u=' + userData.username 
    };
    setUsers([...users, newUser]);
    const { password, ...userWithoutPassword } = newUser;
    setUser(userWithoutPassword as User);
    localStorage.setItem('user', JSON.stringify(userWithoutPassword));
  };

  const addUser = (userData: any) => {
    const newUser: User = { 
      id: Date.now().toString(),
      username: userData.username, 
      password: userData.password,
      role: 'user', 
      name: `${userData.firstName} ${userData.lastName}`,
      avatar: userData.avatar || 'https://i.pravatar.cc/150?u=' + userData.username 
    };
    setUsers([...users, newUser]);
  };

  const updateUser = (id: string, userData: any) => {
    setUsers(users.map(u => u.id === id ? {
      ...u,
      username: userData.username,
      name: `${userData.firstName} ${userData.lastName}`,
      avatar: userData.avatar || u.avatar,
      // Update password only if provided
      ...(userData.password ? { password: userData.password } : {})
    } : u));
  };

  const deleteUser = (id: string) => {
    if (users.find(u => u.id === id)?.username === 'sai') {
      alert("Cannot delete the main admin!");
      return;
    }
    setUsers(users.filter(u => u.id !== id));
  };

  const updateProfile = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      // Also update in the users list
      setUsers(users.map(u => u.id === user.id ? { ...u, ...userData } : u));
    }
  };

  return (
    <AuthContext.Provider value={{ user, users, login, logout, signup, addUser, updateUser, deleteUser, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

// --- Components ---

const Logout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    logout();
    navigate('/signin');
  }, [logout, navigate]);
  return null;
};

const Navbar = () => {
  const { user } = useAuth();
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const showNav = isNavOpen || windowWidth > 1024;

  return (
    <nav>
      <div className="container nav__container">
        <Link to="/" className="nav__logo" onClick={() => setIsNavOpen(false)}>
          <motion.span 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ scale: 1.1, color: 'var(--color-white)' }}
            className="logo-animate"
          >
            BlogAI
          </motion.span>
        </Link>
        <ul className={`nav__items ${isNavOpen ? 'show' : ''}`} style={{ display: showNav ? 'flex' : 'none' }}>
          <li><Link to="/blog" onClick={() => setIsNavOpen(false)}>Blog</Link></li>
          <li><Link to="/about" onClick={() => setIsNavOpen(false)}>About</Link></li>
          <li><Link to="/services" onClick={() => setIsNavOpen(false)}>Services</Link></li>
          <li><Link to="/contact" onClick={() => setIsNavOpen(false)}>Contact</Link></li>
          {!user ? (
            <li><Link to="/signin" onClick={() => setIsNavOpen(false)}>SignIn</Link></li>
          ) : (
            <li className="nav__profile" onMouseEnter={() => setIsProfileOpen(true)} onMouseLeave={() => setIsProfileOpen(false)}>
              <div className="avatar">
                <img src={user.avatar || "https://i.pravatar.cc/150?u=guest"} alt="avatar" referrerPolicy="no-referrer" />
              </div>
              <ul style={{ visibility: isProfileOpen ? 'visible' : 'hidden', opacity: isProfileOpen ? 1 : 0 }}>
                {user.role === 'admin' && <li><Link to="/dashboard" onClick={() => { setIsProfileOpen(false); setIsNavOpen(false); }}>Dashboard</Link></li>}
                <li><Link to="/logout" onClick={() => { setIsProfileOpen(false); setIsNavOpen(false); }}>Logout</Link></li>
              </ul>
            </li>
          )}
        </ul>
        
        <button id="open__nav-btn" onClick={() => setIsNavOpen(true)} style={{ display: isNavOpen || windowWidth > 1024 ? 'none' : 'inline-block' }}><Menu /></button>
        <button id="close__nav-btn" onClick={() => setIsNavOpen(false)} style={{ display: isNavOpen ? 'inline-block' : 'none' }}><X /></button>
      </div>
    </nav>
  );
};

const Footer = () => {
  const { categories } = useBlog();
  return (
    <footer>
      <div className="footer__socials">
        <a href="#" target="_blank"><Youtube size={20} /></a>
        <a href="#" target="_blank"><Instagram size={20} /></a>
        <a href="#" target="_blank"><Linkedin size={20} /></a> 
        <a href="#" target="_blank"><Facebook size={20} /></a> 
      </div>
      <div className="container footer__container">
        <article>
          <h4>Categories</h4>
          <ul>
            {categories.slice(0, 6).map(cat => (
              <li key={cat}><Link to={`/category/${cat.toLowerCase().replace(/ /g, '-')}`}>{cat}</Link></li>
            ))}
          </ul>
        </article>
        <article>
          <h4>Support</h4>
          <ul>
            <li><a href="#">Online Support</a></li>
            <li><a href="#">Call Numbers</a></li>
            <li><a href="#">Emails</a></li>
            <li><a href="#">Social Support</a></li>
            <li><a href="#">Location</a></li>
          </ul>
        </article>
        <article>
          <h4>Blog</h4>
          <ul>
            <li><a href="#">Safety</a></li>
            <li><a href="#">Repair</a></li>
            <li><a href="#">Recent</a></li>
            <li><a href="#">Popular</a></li>
            <li><a href="#">Categories</a></li>
          </ul>
        </article>
        <article>
          <h4>PermaLinks</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/blog">Blog</Link></li>
            <li><Link to="/about">About</Link></li>
            <li><Link to="/services">Services</Link></li>
            <li><Link to="/contact">Contact</Link></li>
          </ul>
        </article>
      </div>
      <div className="footer__copyright">
        <small>Copyright &copy; BlogAI</small>
      </div>
    </footer>
  );
};

// --- Pages ---

const Home = () => {
  const { posts, categories } = useBlog();
  const featuredPost = posts.find(p => p.isFeatured) || posts[0];
  const otherPosts = posts.filter(p => p.id !== featuredPost?.id);

  return (
    <>
      {featuredPost && (
        <section className="featured">
          <div className="container featured__container">            
            <div className="post__thumbnail">
              <img src={featuredPost.thumbnail} alt="featured" referrerPolicy="no-referrer" />
            </div>
            <div className="post__info">
              <Link to={`/category/${featuredPost.category.toLowerCase().replace(/ /g, '-')}`} className="category__button">{featuredPost.category}</Link>
              <h2 className="post__title"><Link to={`/post/${featuredPost.id}`}>{featuredPost.title}</Link></h2>
              <p className="post__body">
                {featuredPost.body.substring(0, 200)}...
              </p>
              <div className="post__author">
                <div className="post__author-avatar">
                  <img src={featuredPost.authorAvatar} alt="author" referrerPolicy="no-referrer" />
                </div>
                <div className="post__author-info">
                  <h5>By: {featuredPost.author}</h5>
                  <small>{featuredPost.date}</small>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="posts">
        <div className="container posts__container">
          {otherPosts.map(post => (
            <article className="post" key={post.id}>
              <div className="post__thumbnail">
                <img src={post.thumbnail} alt="post" referrerPolicy="no-referrer" />
              </div>
              <div className="post__info">
                <Link to={`/category/${post.category.toLowerCase().replace(/ /g, '-')}`} className="category__button">{post.category}</Link>
                <h2 className="post__title"><Link to={`/post/${post.id}`}>{post.title}</Link></h2>
                <p className="post__body">
                  {post.body.substring(0, 150)}...
                </p>
                <div className="post__author">
                  <div className="post__author-avatar">
                    <img src={post.authorAvatar} alt="author" referrerPolicy="no-referrer" />
                  </div>
                  <div className="post__author-info">
                    <h5>By: {post.author}</h5>
                    <small>{post.date}</small>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="category__buttons">
        <div className="container category__buttons-container">
          {categories.map(cat => (
            <Link to={`/category/${cat.toLowerCase().replace(/ /g, '-')}`} className="category__button" key={cat}>{cat}</Link>
          ))}
        </div>
      </section>
    </>
  );
};

const Blog = () => {
  const { posts, categories } = useBlog();
  const { slug } = useParams();
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiPost, setAiPost] = useState<any | null>(null);
  const [showFullAiPost, setShowFullAiPost] = useState(false);

  const generateAIResponse = async (query: string) => {
    if (!query) return;
    setIsGenerating(true);
    setAiPost(null);
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      console.log("AI Search - API Key check:", { 
        exists: !!apiKey, 
        isString: typeof apiKey === 'string',
        isUndefinedStr: apiKey === "undefined",
        length: apiKey?.length 
      });

      if (!apiKey || apiKey === "undefined" || apiKey === "") {
        throw new Error("Gemini API Key is missing or invalid in the browser environment.");
      }

      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Write a comprehensive, high-quality, and engaging blog post for the title: "${query}". 
        The content should be clear, well-structured with Markdown headings (##, ###), lists, and bold text for emphasis. 
        Make it at least 600 words long. Use a professional yet conversational tone. 
        Ensure the meaning is clear and the flow is logical. 
        Focus on providing deep insights and practical value.`,
      });
      
      const text = response.text || "";
      console.log("AI Search - Response received, length:", text.length);
      if (!text) throw new Error("AI returned an empty response.");

      setAiPost({
        id: 'ai-' + Date.now(),
        title: query,
        category: 'AI Generated',
        body: text,
        thumbnail: `https://picsum.photos/seed/${query}/800/500`,
        author: 'AI Assistant',
        authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AI',
        date: new Date().toLocaleDateString(),
        isFeatured: false
      });
    } catch (error) {
      console.error("AI Search failed:", error);
      alert("AI Search failed: " + (error instanceof Error ? error.message : String(error)) + 
            "\n\nTip: Ensure your Gemini API Key is set in the project settings.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(searchInput);
    setAiPost(null);
    
    // Check if we should auto-generate
    const matches = posts.filter(p => 
      p.title.toLowerCase().includes(searchInput.toLowerCase()) || 
      p.body.toLowerCase().includes(searchInput.toLowerCase())
    );
    
    if (matches.length === 0 && searchInput.trim()) {
      generateAIResponse(searchInput);
    }
  };

  const handleAiGenerate = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) {
      alert("Please enter a title or keyword first!");
      return;
    }
    setSearchQuery(searchInput);
    generateAIResponse(searchInput);
  };

  const filteredPosts = posts.filter(p => {
    const matchesCategory = slug 
      ? p.category.toLowerCase().replace(/ /g, '-') === slug 
      : true;
    const matchesSearch = searchQuery 
      ? p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.body.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesCategory && matchesSearch;
  });

  return (
    <>
      <section className="search__bar">
        <form className="container search__bar-container" onSubmit={handleSearch}>
          <div>
            <Search size={18} />
            <input 
              type="search" 
              placeholder="Search posts or enter a title to generate..." 
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
            />
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="submit" className="btn">Go</button> 
              <button 
                type="button" 
                className="btn" 
                onClick={handleAiGenerate}
                style={{ background: 'var(--color-green)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
              >
                <Sparkles size={16} /> AI
              </button>
            </div>
          </div>
        </form>
      </section>
      
      <section className="posts">
        <div className="container posts__container">
          {filteredPosts.map(post => (
            <article className="post" key={post.id}>
              <div className="post__thumbnail">
                <img src={post.thumbnail} alt="post" referrerPolicy="no-referrer" />
              </div>
              <div className="post__info">
                <Link to={`/category/${post.category.toLowerCase().replace(/ /g, '-')}`} className="category__button">{post.category}</Link>
                <h2 className="post__title"><Link to={`/post/${post.id}`}>{post.title}</Link></h2>
                <p className="post__body">
                  {post.body.substring(0, 150)}...
                </p>
                <div className="post__author">
                  <div className="post__author-avatar">
                    <img src={post.authorAvatar} alt="author" referrerPolicy="no-referrer" />
                  </div>
                  <div className="post__author-info">
                    <h5>By: {post.author}</h5>
                    <small>{post.date}</small>
                  </div>
                </div>
              </div>
            </article>
          ))}
          
          {isGenerating && (
            <div className="container" style={{ textAlign: 'center', padding: '2rem' }}>
              <div className="loader"></div>
              <p>Generating a custom post for "<strong>{searchQuery}</strong>"...</p>
            </div>
          )}

          {aiPost && (
            <article className="post ai-generated-post" style={{ border: '2px solid var(--color-green)' }}>
              <div className="post__thumbnail">
                <img src={aiPost.thumbnail} alt="post" referrerPolicy="no-referrer" />
              </div>
              <div className="post__info">
                <span className="category__button" style={{ background: 'var(--color-green)' }}>AI Generated</span>
                <h2 className="post__title">{aiPost.title}</h2>
                <p className="post__body">
                  {aiPost.body.substring(0, 300)}...
                </p>
                <div className="post__author">
                  <div className="post__author-avatar">
                    <img src={aiPost.authorAvatar} alt="author" referrerPolicy="no-referrer" />
                  </div>
                  <div className="post__author-info">
                    <h5>By: {aiPost.author} (Live AI)</h5>
                    <small>{aiPost.date}</small>
                  </div>
                </div>
                <button onClick={(e) => {
                  e.preventDefault();
                  setShowFullAiPost(true);
                }} className="btn sm" style={{ marginTop: '1rem' }}>Read Full AI Post</button>
              </div>
            </article>
          )}

          <AnimatePresence>
            {showFullAiPost && aiPost && (
              <motion.div 
                className="modal__overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowFullAiPost(false)}
                style={{
                  position: 'fixed',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  background: 'rgba(0,0,0,0.8)',
                  zIndex: 2000,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '2rem'
                }}
              >
                <motion.div 
                  className="modal__content"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  onClick={e => e.stopPropagation()}
                  style={{
                    background: 'var(--color-bg)',
                    padding: '2rem',
                    borderRadius: 'var(--card-border-radius-2)',
                    maxWidth: '800px',
                    width: '100%',
                    maxHeight: '90vh',
                    overflowY: 'auto',
                    position: 'relative'
                  }}
                >
                  <button 
                    onClick={() => setShowFullAiPost(false)}
                    style={{
                      position: 'absolute',
                      top: '1rem',
                      right: '1rem',
                      background: 'none',
                      border: 'none',
                      color: 'var(--color-white)',
                      cursor: 'pointer'
                    }}
                  >
                    <X size={24} />
                  </button>
                  <h2 style={{ marginBottom: '1rem' }}>{aiPost.title}</h2>
                  <div className="post__author" style={{ marginBottom: '1.5rem' }}>
                    <div className="post__author-avatar">
                      <img src={aiPost.authorAvatar} alt="author" referrerPolicy="no-referrer" />
                    </div>
                    <div className="post__author-info">
                      <h5>By: {aiPost.author} (Live AI)</h5>
                      <small>{aiPost.date}</small>
                    </div>
                  </div>
                  <div className="post__thumbnail" style={{ marginBottom: '1.5rem', borderRadius: 'var(--card-border-radius-2)', overflow: 'hidden' }}>
                    <img src={aiPost.thumbnail} alt="post" referrerPolicy="no-referrer" />
                  </div>
                  <div className="post__content markdown-body" style={{ lineHeight: '1.6' }}>
                    <ReactMarkdown>{aiPost.body}</ReactMarkdown>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {filteredPosts.length === 0 && !searchQuery && (
            <div className="container" style={{ textAlign: 'center', padding: '2rem' }}>
              <p>No posts found in this category.</p>
            </div>
          )}

          {filteredPosts.length === 0 && searchQuery && !isGenerating && !aiPost && (
            <div className="container" style={{ textAlign: 'center', padding: '2rem' }}>
              <p>No posts found for "<strong>{searchQuery}</strong>".</p>
            </div>
          )}
        </div>
      </section>

      <section className="category__buttons">
        <div className="container category__buttons-container">
          {categories.map(cat => (
            <Link to={`/category/${cat.toLowerCase().replace(/ /g, '-')}`} className="category__button" key={cat}>{cat}</Link>
          ))}
        </div>
      </section>
    </>
  );
};

const SinglePost = () => {
  const { id } = useParams();
  const { getPost } = useBlog();
  const post = getPost(id || "");

  if (!post) return <section className="empty__page"><h1>Post not found</h1></section>;

  return (
    <section className="singlepost">
      <div className="container singlepost__container">
        <h2>{post.title}</h2>
        <div className="post__author">
          <div className="post__author-avatar">
            <img src={post.authorAvatar} alt="author" referrerPolicy="no-referrer" />
          </div>
          <div className="post__author-info">
            <h5>By: {post.author}</h5>
            <small>{post.date}</small>
          </div>
        </div>
        <div className="singlepost__thumbnail">
          <img src={post.thumbnail} alt="post" referrerPolicy="no-referrer" />
        </div>
        <div className="post__content markdown-body" style={{ lineHeight: '1.6' }}>
          <ReactMarkdown>{post.body}</ReactMarkdown>
        </div>
      </div>
    </section>
  );
};

const Signin = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(username, password)) {
      navigate('/');
    } else {
      setError('Invalid username or password');
    }
  };

  return (
    <section className="form__section">
      <div className="container form__section-container">
        <h2>Sign In</h2>
        {error && <div className="alert__message error"><p>{error}</p></div>}
        <form onSubmit={handleSubmit}>
          <input type="text" placeholder="Username or Email" value={username} onChange={e => setUsername(e.target.value)} required />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
          <button type="submit" className="btn">Sign in</button>
          <small>Don't have an account? <Link to="/signup">Sign up</Link></small>
        </form>
      </div>
    </section>
  );
};

const Signup = () => {
  const { signup, addUser, updateUser, users } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdminAddingUser = location.pathname.includes('/dashboard/add-user');
  const isEditingUser = location.pathname.includes('/dashboard/edit-user');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    avatar: ''
  });

  useEffect(() => {
    if (isEditingUser && id) {
      const userToEdit = users.find(u => u.id === id);
      if (userToEdit) {
        const [firstName, ...lastNameParts] = (userToEdit.name || '').split(' ');
        setFormData({
          firstName: firstName || '',
          lastName: lastNameParts.join(' ') || '',
          username: userToEdit.username,
          email: '', 
          password: '',
          confirmPassword: '',
          avatar: userToEdit.avatar || ''
        });
      }
    }
  }, [isEditingUser, id, users]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEditingUser && formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    if (!formData.avatar && !isEditingUser) {
      alert("Please select an avatar");
      return;
    }
    
    if (isEditingUser && id) {
      updateUser(id, formData);
      alert("User updated successfully");
      navigate('/dashboard/manage-users');
    } else if (isAdminAddingUser) {
      addUser(formData);
      alert("User added successfully");
      navigate('/dashboard/manage-users');
    } else {
      signup(formData);
      navigate('/');
    }
  };

  const title = isEditingUser ? "Edit User" : (isAdminAddingUser ? "Add User" : "Sign Up");

  const formContent = (
    <div className={`${(isAdminAddingUser || isEditingUser) ? '' : 'container'} form__section-container`} style={(isAdminAddingUser || isEditingUser) ? { width: '100%', padding: 0 } : {}}>
      <h2>{title}</h2>
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="First Name" value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} required />
        <input type="text" placeholder="Last Name" value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} required />
        <input type="text" placeholder="Username" value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} required />
        <input type="email" placeholder="Email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required />
        {!isEditingUser && (
          <>
            <input type="password" placeholder="Create Password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} required />
            <input type="password" placeholder="Confirm Password" value={formData.confirmPassword} onChange={e => setFormData({...formData, confirmPassword: e.target.value})} required />
          </>
        )}
        <div className="form__control">
          <label htmlFor="avatar">User Avatar</label>
          <input type="file" id="avatar" onChange={handleFileChange} required={!isEditingUser} />
        </div>
        {formData.avatar && (
          <div className="avatar-preview" style={{ width: '100px', height: '100px', margin: '1rem 0', borderRadius: '50%', overflow: 'hidden', border: '2px solid var(--color-primary)' }}>
            <img src={formData.avatar} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        )}
        <button type="submit" className="btn">{title}</button>
        {!isAdminAddingUser && !isEditingUser && <small>Already have an Account? <Link to="/signin">Sign in</Link></small>}
      </form>
    </div>
  );

  if (isAdminAddingUser || isEditingUser) {
    return (
      <DashboardLayout>
        {formContent}
      </DashboardLayout>
    );
  }

  return (
    <section className="form__section">
      {formContent}
    </section>
  );
};

// --- Dashboard Components ---

const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 600);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path ? 'active' : '';

  return (
    <section className="dashboard">
      <div className="container dashboard__container">
        <button className="sidebar__toggle" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
          {isSidebarOpen ? <ChevronLeft /> : <ChevronRight />}
        </button>

        <aside style={{ left: isSidebarOpen ? '0' : '-100%' }}>
          <ul>
            <li><Link to="/dashboard/add-post" className={isActive('/dashboard/add-post')}><PenTool size={18} /><h5>Add Post</h5></Link></li>
            <li><Link to="/dashboard" className={isActive('/dashboard')}><LayoutDashboard size={18} /><h5>Manage Posts</h5></Link></li>
            <li><Link to="/dashboard/add-user" className={isActive('/dashboard/add-user')}><UserPlus size={18} /><h5>Add User</h5></Link></li>
            <li><Link to="/dashboard/manage-users" className={isActive('/dashboard/manage-users')}><Users size={18} /><h5>Manage Users</h5></Link></li>
            <li><Link to="/dashboard/add-category" className={isActive('/dashboard/add-category')}><Edit size={18} /><h5>Add Category</h5></Link></li>
            <li><Link to="/dashboard/manage-categories" className={isActive('/dashboard/manage-categories')}><List size={18} /><h5>Manage Categories</h5></Link></li>
            <li><Link to="/dashboard/inbox" className={isActive('/dashboard/inbox')}><InboxIcon size={18} /><h5>Inbox</h5></Link></li>
            <li><Link to="/dashboard/profile" className={isActive('/dashboard/profile')}><UserIcon size={18} /><h5>Profile</h5></Link></li>
          </ul>
        </aside>
        <main>
          {children}
        </main>
      </div>
    </section>
  );
};

const ManagePosts = () => {
  const { posts, deletePost } = useBlog();
  return (
    <DashboardLayout>
      <h2>Manage Posts</h2>
      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Category</th>
            <th>Edit</th>
            <th>Delete</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.id}>
              <td>{post.title}</td>
              <td>{post.category}</td>
              <td><Link to={`/dashboard/edit-post/${post.id}`} className="btn sm">Edit</Link></td>
              <td><button onClick={() => deletePost(post.id)} className="btn sm danger"><Trash2 size={14} /></button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </DashboardLayout>
  );
};

const AddPost = () => {
  const { addPost, updatePost, getPost, categories } = useBlog();
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(categories[0] || 'Travel');
  const [isFeatured, setIsFeatured] = useState(false);
  const [body, setBody] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (id) {
      const post = getPost(id);
      if (post) {
        setTitle(post.title);
        setCategory(post.category);
        setIsFeatured(!!post.isFeatured);
        setBody(post.body);
        setThumbnail(post.thumbnail);
      }
    }
  }, [id, getPost]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnail(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!thumbnail) {
      alert("Please select a thumbnail!");
      return;
    }

    if (id) {
      updatePost(id, {
        title,
        category,
        body,
        isFeatured,
        thumbnail
      });
      alert("Post updated successfully!");
    } else {
      addPost({
        title,
        category,
        body,
        isFeatured,
        thumbnail
      });
      alert("Post added successfully!");
    }
    navigate('/blog');
  };

  const generateWithAI = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!title) {
      alert("Please enter a title first!");
      return;
    }
    setIsGenerating(true);
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      console.log("AI AddPost - API Key check:", { 
        exists: !!apiKey, 
        isString: typeof apiKey === 'string',
        isUndefinedStr: apiKey === "undefined",
        length: apiKey?.length 
      });

      if (!apiKey || apiKey === "undefined" || apiKey === "") {
        throw new Error("Gemini API Key is missing or invalid in the browser environment.");
      }

      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Write a comprehensive, high-quality, and engaging blog post body for the title: "${title}". 
        The content should be clear, well-structured with Markdown headings (##, ###), lists, and bold text for emphasis. 
        Make it at least 800 words long. Use a professional yet conversational tone. 
        Ensure the meaning is clear and the flow is logical.
        Also, if you think a different category from this list would be more appropriate, suggest it: [${categories.join(', ')}].
        
        Return the response in JSON format:
        {
          "suggestedCategory": "Category Name from the list (optional)",
          "body": "The full blog post body content in Markdown format"
        }`,
        config: {
          responseMimeType: "application/json"
        }
      });
      
      let text = response.text || "{}";
      console.log("AI AddPost - Response received, length:", text.length);
      // Clean up potential markdown wrapping
      text = text.replace(/^```json\n?/, "").replace(/\n?```$/, "").trim();
      
      const result = JSON.parse(text);
      if (result.body) {
        setBody(result.body);
      }
      if (result.suggestedCategory && categories.includes(result.suggestedCategory)) {
        setCategory(result.suggestedCategory);
      }
    } catch (error) {
      console.error("AI AddPost failed:", error);
      alert("AI AddPost failed: " + (error instanceof Error ? error.message : String(error)) + 
            "\n\nTip: Ensure your Gemini API Key is set in the project settings.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="form__section-container" style={{ width: '100%' }}>
        <h2>{id ? 'Edit Post' : 'Add Post'}</h2>
        <form onSubmit={handleSubmit}>
          <input type="text" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} required />
          <select value={category} onChange={e => setCategory(e.target.value)}>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <div className="form__control inline">
            <input type="checkbox" id="is_featured" checked={isFeatured} onChange={e => setIsFeatured(e.target.checked)} />
            <label htmlFor="is_featured">Featured</label>
          </div>
          <textarea placeholder="Body" rows={10} value={body} onChange={e => setBody(e.target.value)} required></textarea>
          
          {body && (
            <div className="body-preview" style={{ marginTop: '1rem', padding: '1rem', background: 'var(--color-bg)', borderRadius: '8px', border: '1px solid var(--color-gray-700)' }}>
              <h4 style={{ marginBottom: '0.5rem', color: 'var(--color-primary)' }}>Content Preview</h4>
              <div className="markdown-body" style={{ fontSize: '0.9rem' }}>
                <ReactMarkdown>{body}</ReactMarkdown>
              </div>
            </div>
          )}

          <button onClick={generateWithAI} className="btn" disabled={isGenerating} style={{ background: 'var(--color-green)', margin: '1rem 0' }}>
            {isGenerating ? 'Generating...' : 'Generate With AI'}
          </button>
          <div className="form__control">
            <label htmlFor="thumbnail">Add Thumbnail</label>
            <input type="file" id="thumbnail" onChange={handleFileChange} required={!id} />
          </div>
          {thumbnail && (
            <div className="thumbnail-preview" style={{ width: '100%', maxHeight: '200px', margin: '1rem 0', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--color-gray-200)' }}>
              <img src={thumbnail} alt="Preview" style={{ width: '100%', height: 'auto', objectFit: 'cover' }} />
            </div>
          )}
          <button type="submit" className="btn">{id ? 'Update Post' : 'Add Post'}</button>
        </form>
      </div>
    </DashboardLayout>
  );
};

const AddCategory = () => {
  const { addCategory, categories } = useBlog();
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');

  useEffect(() => {
    if (id && categories[parseInt(id)]) {
      setTitle(categories[parseInt(id)]);
    }
  }, [id, categories]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      addCategory(title.trim());
      navigate('/dashboard/manage-categories');
    }
  };

  return (
    <DashboardLayout>
      <div className="form__section-container" style={{ width: '100%', padding: 0 }}>
        <h2>{id ? 'Edit Category' : 'Add Category'}</h2>
        <form onSubmit={handleSubmit}>
          <input type="text" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} required />
          <button type="submit" className="btn">{id ? 'Update Category' : 'Add Category'}</button>
        </form>
      </div>
    </DashboardLayout>
  );
};

const ManageCategories = () => {
  const { categories, deleteCategory } = useBlog();
  return (
    <DashboardLayout>
      <h2>Manage Categories</h2>
      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Edit</th>
            <th>Delete</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((category, i) => (
            <tr key={i}>
              <td>{category}</td>
              <td><Link to={`/dashboard/edit-category/${i}`} className="btn sm">Edit</Link></td>
              <td><button onClick={() => deleteCategory(category)} className="btn sm danger"><Trash2 size={14} /></button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </DashboardLayout>
  );
};

const Inbox = () => {
  const { messages, deleteMessage } = useBlog();
  return (
    <DashboardLayout>
      <h2>Inbox</h2>
      {messages.length === 0 ? (
        <p>No messages in your inbox.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Message</th>
              <th>Date</th>
              <th>Delete</th>
            </tr>
          </thead>
          <tbody>
            {messages.map((msg) => (
              <tr key={msg.id}>
                <td>{msg.name}</td>
                <td>{msg.email}</td>
                <td>{msg.message}</td>
                <td>{msg.date}</td>
                <td><button onClick={() => deleteMessage(msg.id)} className="btn sm danger"><Trash2 size={14} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </DashboardLayout>
  );
};

const ManageUsers = () => {
  const { users, deleteUser } = useAuth();
  return (
    <DashboardLayout>
      <h2>Manage Users</h2>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Username</th>
            <th>Edit</th>
            <th>Delete</th>
            <th>Admin</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.name}</td>
              <td>{u.username}</td>
              <td><Link to={`/dashboard/edit-user/${u.id}`} className="btn sm">Edit</Link></td>
              <td><button onClick={() => deleteUser(u.id)} className="btn sm danger"><Trash2 size={14} /></button></td>
              <td>{u.role === 'admin' ? 'Yes' : 'No'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </DashboardLayout>
  );
};

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, avatar });
    alert("Profile updated successfully!");
  };

  return (
    <DashboardLayout>
      <h2>My Profile</h2>
      <div className="form__section-container" style={{ width: '100%', padding: 0 }}>
        <form onSubmit={handleSubmit}>
          <div className="form__control">
            <label>Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div className="form__control">
            <label>Profile Picture</label>
            <input type="file" onChange={handleFileChange} />
          </div>
          {avatar && (
            <div className="avatar-preview" style={{ width: '100px', height: '100px', borderRadius: '50%', overflow: 'hidden', margin: '1rem 0', border: '2px solid var(--color-primary)' }}>
              <img src={avatar} alt="Avatar Preview" />
            </div>
          )}
          <button type="submit" className="btn primary">Update Profile</button>
        </form>
      </div>
    </DashboardLayout>
  );
};

const About = () => (
  <section className="about">
    <div className="container about__container">
      <div className="about__image">
        <img src="https://picsum.photos/seed/about/600/800" alt="About Us" referrerPolicy="no-referrer" />
      </div>
      <div className="about__content">
        <h1>About Our Blog</h1>
        <p>
          Welcome to our dynamic blog platform, a space dedicated to sharing stories, insights, and knowledge across various categories. 
          Our mission is to provide a voice for creators and a source of inspiration for readers worldwide.
        </p>
        <p>
          Founded in 2024, we've grown from a small personal project into a vibrant community. 
          Whether you're interested in Travel, Technology, Food, or Lifestyle, we have something for everyone.
        </p>
        <div className="about__stats">
          <div className="stat">
            <h3>10k+</h3>
            <small>Active Readers</small>
          </div>
          <div className="stat">
            <h3>500+</h3>
            <small>Published Posts</small>
          </div>
          <div className="stat">
            <h3>50+</h3>
            <small>Expert Authors</small>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const Services = () => (
  <section className="services">
    <div className="container services__container">
      <div className="services__header">
        <h1>Our Services</h1>
        <p>We offer more than just great content. Explore how we can help you grow.</p>
      </div>
      <div className="services__grid">
        <div className="service">
          <div className="service__icon"><PenTool /></div>
          <h3>Content Creation</h3>
          <p>Professional writing services for your business or personal brand.</p>
          <ul>
            <li><CheckCircle size={14} /> Blog Posts</li>
            <li><CheckCircle size={14} /> Copywriting</li>
            <li><CheckCircle size={14} /> Editing</li>
          </ul>
        </div>
        <div className="service">
          <div className="service__icon"><Sparkles /></div>
          <h3>AI Integration</h3>
          <p>Leverage the power of AI to generate ideas and draft content quickly.</p>
          <ul>
            <li><CheckCircle size={14} /> Topic Research</li>
            <li><CheckCircle size={14} /> Content Drafting</li>
            <li><CheckCircle size={14} /> SEO Optimization</li>
          </ul>
        </div>
        <div className="service">
          <div className="service__icon"><Users /></div>
          <h3>Community Management</h3>
          <p>Build and engage with your audience effectively.</p>
          <ul>
            <li><CheckCircle size={14} /> Social Media</li>
            <li><CheckCircle size={14} /> Email Newsletters</li>
            <li><CheckCircle size={14} /> Forum Moderation</li>
          </ul>
        </div>
      </div>
    </div>
  </section>
);

const Contact = () => {
  const { addMessage } = useBlog();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addMessage({
      name: formData.name,
      email: formData.email,
      message: `${formData.subject}: ${formData.message}`
    });
    setSubmitted(true);
    setFormData({ name: '', email: '', subject: '', message: '' });
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <section className="contact">
      <div className="container contact__container">
        <div className="contact__info">
          <h1>Get In Touch</h1>
          <p>Have a question or want to collaborate? We'd love to hear from you!</p>
          <div className="contact__details">
            <div className="contact__detail">
              <Mail />
              <div>
                <h5>Email</h5>
                <small>saisundar.m37@gmail.com</small>
              </div>
            </div>
            <div className="contact__detail">
              <Phone />
              <div>
                <h5>Phone</h5>
                <small>+91-9884242598</small>
              </div>
            </div>
            <div className="contact__detail">
              <MapPin />
              <div>
                <h5>Location</h5>
                <small>Chennai</small>
              </div>
            </div>
          </div>
        </div>
        <form className="contact__form" onSubmit={handleSubmit}>
          {submitted && <div className="alert__message success"><p>Message sent successfully!</p></div>}
          <input 
            type="text" 
            placeholder="Full Name" 
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
            required 
          />
          <input 
            type="email" 
            placeholder="Email Address" 
            value={formData.email}
            onChange={e => setFormData({...formData, email: e.target.value})}
            required 
          />
          <input 
            type="text" 
            placeholder="Subject" 
            value={formData.subject}
            onChange={e => setFormData({...formData, subject: e.target.value})}
            required 
          />
          <textarea 
            rows={7} 
            placeholder="Your Message" 
            value={formData.message}
            onChange={e => setFormData({...formData, message: e.target.value})}
            required
          ></textarea>
          <button type="submit" className="btn primary">Send Message</button>
        </form>
      </div>
    </section>
  );
};

const EmptyPage = ({ title }: { title: string }) => (
  <section className="empty__page">
    <h1>{title} Page</h1>
  </section>
);

// --- Protected Route ---
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  if (!user || user.role !== 'admin') {
    return <Navigate to="/signin" replace />;
  }
  return <>{children}</>;
};

// --- Page Wrapper for Animation ---
const PageWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, filter: 'brightness(1.5)' }}
      animate={{ opacity: 1, filter: 'brightness(1)' }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="page-shine"
    >
      {children}
    </motion.div>
  );
};

// --- Main App ---

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AuthProvider>
      <BlogProvider>
        <Router>
          <AnimatePresence>
            {showSplash && (
              <motion.div 
                className="splash-screen"
                initial={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 1.5, filter: 'blur(10px)' }}
                transition={{ duration: 0.8, ease: "easeInOut" }}
              >
                <motion.h1 
                  className="splash-logo"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1, delay: 0.2 }}
                >
                  BlogAI
                </motion.h1>
              </motion.div>
            )}
          </AnimatePresence>
          <Navbar />
          <PageWrapper>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/about" element={<About />} />
              <Route path="/services" element={<Services />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/signin" element={<Signin />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/logout" element={<Logout />} />
              <Route path="/post/:id" element={<SinglePost />} />
              <Route path="/category/:slug" element={<Blog />} />
              
              {/* Admin Routes */}
              <Route path="/dashboard" element={<ProtectedRoute><ManagePosts /></ProtectedRoute>} />
              <Route path="/dashboard/add-post" element={<ProtectedRoute><AddPost /></ProtectedRoute>} />
              <Route path="/dashboard/edit-post/:id" element={<ProtectedRoute><AddPost /></ProtectedRoute>} />
              <Route path="/dashboard/add-user" element={<ProtectedRoute><Signup /></ProtectedRoute>} />
              <Route path="/dashboard/manage-users" element={<ProtectedRoute><ManageUsers /></ProtectedRoute>} />
              <Route path="/dashboard/add-category" element={<ProtectedRoute><AddCategory /></ProtectedRoute>} />
              <Route path="/dashboard/manage-categories" element={<ProtectedRoute><ManageCategories /></ProtectedRoute>} />
              <Route path="/dashboard/edit-category/:id" element={<ProtectedRoute><AddCategory /></ProtectedRoute>} />
              <Route path="/dashboard/edit-user/:id" element={<ProtectedRoute><Signup /></ProtectedRoute>} />
              <Route path="/dashboard/inbox" element={<ProtectedRoute><Inbox /></ProtectedRoute>} />
              <Route path="/dashboard/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            </Routes>
          </PageWrapper>
          <Footer />
        </Router>
      </BlogProvider>
    </AuthProvider>
  );
}
