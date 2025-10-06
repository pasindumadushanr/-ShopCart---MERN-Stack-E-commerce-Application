import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
  Package, 
  Users, 
  ShoppingBag, 
  TrendingUp,
  Plus,
  Eye,
  Edit,
  Trash2,
  Image,
  BarChart3,
  Settings,
  Upload
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCategories: 0,
    totalOrders: 0,
    totalUsers: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);

  // Fetch dashboard stats from APIs
  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        // Check if user is authenticated and is admin
        if (!user || user.role !== 'admin') {
          console.warn('Admin access required for dashboard stats');
          return;
        }

        console.log('📊 Fetching dashboard stats...');

        // Fetch stats from endpoints with proper structure
        const fetchStats = async () => {
          const results = {
            products: 0,
            categories: 0,
            orders: 0,
            users: 0
          };

          try {
            // Fetch products
            const productsResponse = await fetch('/api/products', {
              credentials: 'include'
            });
            if (productsResponse.ok) {
              const productsData = await productsResponse.json();
              console.log('📦 Products response:', productsData);
              results.products = productsData.data?.data?.length || 0;
            }
          } catch (error) {
            console.warn('Products fetch failed:', error.message);
          }

          try {
            // Fetch categories
            const categoriesResponse = await fetch('/api/categories', {
              credentials: 'include'
            });
            if (categoriesResponse.ok) {
              const categoriesData = await categoriesResponse.json();
              console.log('📂 Categories response:', categoriesData);
              // Handle both possible response structures
              results.categories = categoriesData.data?.length || categoriesData.categories?.length || 0;
            }
          } catch (error) {
            console.warn('Categories fetch failed:', error.message);
          }

          try {
            // Try to fetch orders stats
            const ordersResponse = await fetch('/api/orders/stats/overview', {
              credentials: 'include'
            });
            if (ordersResponse.ok) {
              const ordersData = await ordersResponse.json();
              console.log('📋 Orders response:', ordersData);
              results.orders = ordersData.data?.totalOrders || 0;
            }
          } catch (error) {
            console.warn('Orders stats failed:', error.message);
          }

          try {
            // Try to fetch users stats
            const usersResponse = await fetch('/api/users/stats', {
              credentials: 'include'
            });
            if (usersResponse.ok) {
              const usersData = await usersResponse.json();
              console.log('👥 Users response:', usersData);
              results.users = usersData.data?.total || 0;
            }
          } catch (error) {
            console.warn('Users stats failed:', error.message);
          }

          return results;
        };

        const results = await fetchStats();

        setStats({
          totalProducts: results.products,
          totalCategories: results.categories,
          totalOrders: results.orders,
          totalUsers: results.users
        });

        console.log('✅ Dashboard stats updated:', results);

        // Mock recent activity for now - could be enhanced with real activity logs
        setRecentActivity([
          {
            id: 1,
            type: 'product',
            action: 'created',
            item: 'Samsung Galaxy S24',
            timestamp: new Date().toISOString(),
            user: 'Admin'
          },
          {
            id: 2,
            type: 'order',
            action: 'received',
            item: 'Order #1001',
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            user: 'John Doe'
          },
          {
            id: 3,
            type: 'category',
            action: 'updated',
            item: 'Electronics',
            timestamp: new Date(Date.now() - 7200000).toISOString(),
            user: 'Admin'
          }
        ]);
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        toast.error('Failed to load dashboard statistics');
      }
    };

    fetchDashboardStats();
  }, [user]);

  const quickActions = [
    {
      title: 'Add Product',
      description: 'Create a new product',
      icon: Plus,
      link: '/admin/products/new',
      color: 'blue'
    },
    {
      title: 'Manage Products',
      description: 'View and edit products',
      icon: Package,
      link: '/admin/products',
      color: 'green'
    },
    {
      title: 'Manage Categories',
      description: 'Organize categories',
      icon: BarChart3,
      link: '/admin/categories',
      color: 'purple'
    },
    {
      title: 'View Orders',
      description: 'Process customer orders',
      icon: ShoppingBag,
      link: '/admin/orders',
      color: 'orange'
    },
    {
      title: 'Upload Images',
      description: 'Manage media files',
      icon: Upload,
      link: '/admin/uploads',
      color: 'pink'
    },
    {
      title: 'User Management',
      description: 'Manage user accounts',
      icon: Users,
      link: '/admin/users',
      color: 'indigo'
    }
  ];

  const statCards = [
    {
      title: 'Total Products',
      value: stats.totalProducts,
      icon: Package,
      color: 'blue',
      change: '+12%'
    },
    {
      title: 'Categories',
      value: stats.totalCategories,
      icon: BarChart3,
      color: 'green',
      change: '+2%'
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: 'purple',
      change: '+23%'
    },
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'orange',
      change: '+8%'
    }
  ];

  const getColorClasses = (color) => {
    const colors = {
      blue: 'bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100',
      green: 'bg-green-50 text-green-600 border-green-200 hover:bg-green-100',
      purple: 'bg-purple-50 text-purple-600 border-purple-200 hover:bg-purple-100',
      orange: 'bg-orange-50 text-orange-600 border-orange-200 hover:bg-orange-100',
      pink: 'bg-pink-50 text-pink-600 border-pink-200 hover:bg-pink-100',
      indigo: 'bg-indigo-50 text-indigo-600 border-indigo-200 hover:bg-indigo-100'
    };
    return colors[color] || colors.blue;
  };

  const getStatColorClasses = (color) => {
    const colors = {
      blue: 'bg-blue-500',
      green: 'bg-green-500',
      purple: 'bg-purple-500',
      orange: 'bg-orange-500'
    };
    return colors[color] || colors.blue;
  };

  const formatActivityTime = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now - time) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    } else if (diffInMinutes < 1440) {
      return `${Math.floor(diffInMinutes / 60)}h ago`;
    } else {
      return `${Math.floor(diffInMinutes / 1440)}d ago`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Admin Dashboard 👨‍💼
            </h1>
            <p className="text-gray-600 mt-2">
              Welcome back, {user?.firstName}! Here's your store overview
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
              Admin Access
            </div>
            <Link 
              to="/admin/settings"
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Settings className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const IconComponent = stat.icon;
          return (
            <div key={index} className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
                  <p className="text-sm text-green-600 mt-1">{stat.change} from last month</p>
                </div>
                <div className={`p-3 rounded-lg ${getStatColorClasses(stat.color)}`}>
                  <IconComponent className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map((action, index) => {
            const IconComponent = action.icon;
            return (
              <Link
                key={index}
                to={action.link}
                className={`p-4 rounded-lg border-2 transition-all duration-200 ${getColorClasses(action.color)}`}
              >
                <div className="flex items-start space-x-3">
                  <IconComponent className="w-6 h-6 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold">{action.title}</h3>
                    <p className="text-sm opacity-75 mt-1">{action.description}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Recent Activity</h2>
          <Link 
            to="/admin/activity"
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            View All
          </Link>
        </div>
        <div className="space-y-4">
          {recentActivity.length > 0 ? (
            recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50">
                <div className="flex-shrink-0">
                  {activity.type === 'product' && <Package className="w-5 h-5 text-blue-500" />}
                  {activity.type === 'order' && <ShoppingBag className="w-5 h-5 text-green-500" />}
                  {activity.type === 'category' && <BarChart3 className="w-5 h-5 text-purple-500" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900">
                    <span className="font-medium">{activity.user}</span> {activity.action}{' '}
                    <span className="font-medium">{activity.item}</span>
                  </p>
                  <p className="text-xs text-gray-500">{formatActivityTime(activity.timestamp)}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <TrendingUp className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No recent activity</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;