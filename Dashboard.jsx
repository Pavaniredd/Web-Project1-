import React, { useEffect, useState } from 'react';
import useAuthStore from '../store/useAuthStore';
import { getTasks, updateTaskStatus } from '../services/apiService';

const Dashboard = () => {
    const { user } = useAuthStore();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Filtered lists for the dashboard view
    const myAssignedTasks = tasks.filter(t => t.assignedTo._id === user.id);
    const myCreatedTasks = tasks.filter(t => t.createdBy._id === user.id);

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                setLoading(true);
                const data = await getTasks();
                setTasks(data);
            } catch (err) {
                setError('Failed to load tasks.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchTasks();
    }, []);

    const handleStatusChange = async (taskId, newStatus) => {
        try {
            await updateTaskStatus(taskId, newStatus);
            // Optimistically update the local state
            setTasks(prevTasks => prevTasks.map(t => 
                t._id === taskId ? { ...t, status: newStatus } : t
            ));
        } catch (err) {
            setError('Failed to update task status.');
        }
    };

    const TaskCard = ({ task }) => (
        <div className="p-4 mb-3 rounded-lg shadow-md bg-white dark:bg-gray-800 border-l-4 border-blue-500">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">{task.title}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Assigned To: **{task.assignedTo.username}**</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Status: <span className={`font-semibold ${task.status === 'Completed' ? 'text-green-500' : 'text-yellow-500'}`}>{task.status}</span></p>
            
            {/* Action for the assigned user */}
            {task.assignedTo._id === user.id && (
                <div className="mt-2 flex space-x-2">
                    <button
                        onClick={() => handleStatusChange(task._id, 'In Progress')}
                        disabled={task.status === 'Completed'}
                        className="text-xs bg-yellow-500 text-white px-3 py-1 rounded disabled:opacity-50"
                    >
                        Mark In Progress
                    </button>
                    <button
                        onClick={() => handleStatusChange(task._id, 'Completed')}
                        className="text-xs bg-green-600 text-white px-3 py-1 rounded"
                    >
                        Mark Completed
                    </button>
                </div>
            )}
        </div>
    );

    if (loading) return <div className="text-center text-gray-600 dark:text-gray-400">Loading tasks...</div>;
    if (error) return <div className="text-center text-red-500">{error}</div>;

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">👋 Welcome, {user.username} ({user.role})</h2>

            <section>
                <h3 className="text-2xl font-semibold mb-4 text-gray-700 dark:text-gray-200">Tasks Assigned To Me</h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {myAssignedTasks.length > 0 ? (
                        myAssignedTasks.map(task => <TaskCard key={task._id} task={task} />)
                    ) : (
                        <p className="text-gray-500 dark:text-gray-400 col-span-3">No tasks currently assigned to you.</p>
                    )}
                </div>
            </section>
            
            {/* Manager-Specific View */}
            {user.role === 'Manager' && (
                <section>
                    <h3 className="text-2xl font-semibold mb-4 text-gray-700 dark:text-gray-200 mt-8">Tasks Created By Me</h3>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {myCreatedTasks.length > 0 ? (
                            myCreatedTasks.map(task => <TaskCard key={task._id} task={task} />)
                        ) : (
                            <p className="text-gray-500 dark:text-gray-400 col-span-3">You have not created any tasks yet.</p>
                        )}
                    </div>
                </section>
            )}
        </div>
    );
};

export default Dashboard;