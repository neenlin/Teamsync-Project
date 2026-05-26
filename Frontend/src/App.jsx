import React, { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2, XCircle, Hash, Send, AlertTriangle, 
  ShieldCheck, Activity, LogOut, CheckSquare, 
  BarChart2, UserCircle2, Clock, Lock, Plus, Trash2, Settings, Eraser, TrendingUp, HelpCircle, Users
} from 'lucide-react';

const API_BASE_URL = 'http://localhost:3000/api';

export default function App() {
  const [user, setUser] = useState(null);
  const [notification, setNotification] = useState(null);
  const [loginInput, setLoginInput] = useState('M001'); 
  const [loginPassword, setLoginPassword] = useState('member123');

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginInput, password: loginPassword })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setUser(data);
        showNotification(`Welcome back, ${data.name}!`);
      } else {
        showNotification(data.message || 'Login failed. Check credentials.', 'error');
      }
    } catch (err) {
      showNotification('Cannot connect to TeamSync backend server.', 'error');
    }
  };

  const handleLogout = () => {
    setUser(null);
    showNotification('Successfully logged out.');
  };

  const Toast = () => notification && (
    <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-[100] pointer-events-none animate-in fade-in slide-in-from-top-4">
        <div className={`px-5 py-3 rounded-xl shadow-2xl flex items-center font-bold text-sm border ${
          notification.type === 'error' ? 'bg-[#B87272] border-[#a06060] text-white' : 'bg-[#1C1C1C] border-[#B89C72] text-[#B89C72]'
        }`}>
          {notification.type === 'error' ? <XCircle className="w-4 h-4 mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
          {notification.message}
        </div>
    </div>
  );

  const btnPrimary = "bg-[#B89C72] hover:bg-[#a88c63] text-[#121212] font-bold transform active:scale-95 transition-all duration-150 flex items-center justify-center rounded-lg";
  const btnSecondary = "bg-[#252525] border border-[#333] hover:border-[#B89C72] text-[#E0E0E0] transform active:scale-95 transition-all duration-150 flex items-center justify-center rounded-lg";
  const linkStyle = "hover:text-[#B89C72] transition-colors cursor-pointer";

  if (!user) {
    return (
      <div className="min-h-screen bg-[#121212] flex flex-col justify-center items-center font-sans">
        <Toast />
        <div className="bg-[#1C1C1C] p-10 rounded-2xl shadow-2xl border border-[#2E2E2E] w-full max-w-md">
            <div className="flex justify-center mb-6">
              <div className="bg-[#B89C72]/10 border border-[#B89C72]/30 p-4 rounded-xl shadow-lg">
                <Activity className="w-10 h-10 text-[#B89C72]" />
              </div>
            </div>
            <h2 className="text-3xl font-black mb-2 text-center text-[#E0E0E0] tracking-wide">TeamSync</h2>
            <p className="text-center text-[#888] text-sm mb-8 font-medium">Objective Collaboration Data</p>
            
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-[#888] mb-1 uppercase tracking-wider">User ID</label>
                <input 
                  type="text" value={loginInput} onChange={(e) => setLoginInput(e.target.value)}
                  className="w-full px-4 py-3 bg-[#121212] border border-[#333] text-[#E0E0E0] rounded-lg focus:outline-none focus:border-[#B89C72] transition-colors placeholder-[#444]"
                  placeholder="e.g., T001, L001, M001"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#888] mb-1 uppercase tracking-wider">Password</label>
                <input 
                  type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-[#121212] border border-[#333] text-[#E0E0E0] rounded-lg focus:outline-none focus:border-[#B89C72] transition-colors placeholder-[#444]"
                  placeholder="Enter password"
                />
              </div>
              <button type="submit" className={`w-full py-3 mt-2 ${btnPrimary}`}>
                  Secure Login
              </button>
            </form>
            
            <div className="mt-6 text-xs text-center text-[#555] font-mono leading-relaxed">
              Instructor: T001 | Leaders: L001, L002 | Members: M001-M008<br/>
              Password: [role]123 (e.g. prof123, leader123)
            </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Toast />
      {user.role === 'Instructor' ? (
        <InstructorDashboard user={user} onLogout={handleLogout} showNotification={showNotification} btnPrimary={btnPrimary} btnSecondary={btnSecondary} linkStyle={linkStyle} />
      ) : (
        <ModernWorkspace user={user} onLogout={handleLogout} showNotification={showNotification} btnPrimary={btnPrimary} btnSecondary={btnSecondary} linkStyle={linkStyle} />
      )}
    </>
  );
}

// ---------------------------------------------------------
// Shared SVG Chart & Tooltip Component
// ---------------------------------------------------------
const renderActivityChart = (analytics, dailyData) => {
  if (!dailyData || dailyData.length === 0) return <div className="text-[#888] text-sm text-center py-6">No recent activity data found.</div>;
  
  const days = [...Array(7)].map((_, i) => {
     const d = new Date();
     d.setDate(d.getDate() - (6 - i));
     return d.toISOString().split('T')[0];
  });

  return (
    <div className="mt-8 bg-[#1C1C1C] border border-[#2E2E2E] rounded-xl p-6">
       <div className="flex items-center justify-between mb-6">
         <h3 className="text-sm font-bold text-[#E0E0E0] flex items-center uppercase tracking-wider">
           <TrendingUp className="w-4 h-4 mr-2 text-[#B89C72]" /> 7-Day Activity Trend (Messages)
           
           {/* Detailed Tooltip in strictly English */}
           <div className="relative group flex items-center ml-2">
             <HelpCircle className="w-4 h-4 text-[#888] hover:text-[#B89C72] cursor-help transition-colors" />
             <div className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 w-[350px] bg-[#1a1a1a] border border-[#333] text-gray-300 text-xs p-4 rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none z-[100] shadow-2xl transition-all duration-200 text-left">
               <p className="whitespace-pre-wrap leading-relaxed">
{`Spam Prevention Mechanism (Backend):
- Messages with <= 2 characters are ignored.
- If a user sends 3+ identical messages of >= 50 characters within 5 minutes, they are ignored as spam.

Team Communication Health Logic:
- All members must participate, or 'Alert: Silent Members' is shown.
- All members must have spoken within the last 7 days, or 'Alert: Lacking Recent Comm' is shown.
- Disparity check: The most active member cannot exceed the least active by 3x (only triggers if max messages > 5). Otherwise, 'Alert: High Disparity' is shown.
- If all checks pass, it displays 'Healthy Team'.`}
               </p>
             </div>
           </div>
         </h3>
       </div>

       <div className="space-y-6">
         {analytics.map(member => {
            const memberCounts = days.map(day => {
               const count = dailyData.filter(log => log.user_id === member.user_id && log.created_at.startsWith(day)).length;
               return { day, count };
            });
            const maxCount = Math.max(...memberCounts.map(m => m.count), 5); 

            return (
              <div key={member.user_id} className="flex flex-col md:flex-row md:items-center gap-4">
                 <div className="w-32 truncate text-sm font-bold text-[#B89C72]">{member.full_name}</div>
                 <div className="flex-1 flex items-end h-12 gap-2 pb-1 border-b border-[#333]">
                    {memberCounts.map((mc, i) => {
                       const heightPct = (mc.count / maxCount) * 100;
                       return (
                         <div key={i} className="flex-1 flex flex-col justify-end items-center group/bar relative">
                            <div className="w-full bg-[#8BB892]/80 group-hover/bar:bg-[#8BB892] rounded-t-sm transition-all duration-300" 
                                 style={{ height: `${Math.max(heightPct, 2)}%` }}></div>
                            <div className="absolute -top-6 opacity-0 group-hover/bar:opacity-100 text-[10px] bg-[#121212] text-white px-1.5 py-0.5 rounded transition-opacity pointer-events-none">
                               {mc.count}
                            </div>
                         </div>
                       )
                    })}
                 </div>
              </div>
            );
         })}
       </div>
       <div className="flex md:pl-36 mt-2 gap-2 text-[10px] text-[#555] font-mono">
          {days.map((d, i) => <div key={i} className="flex-1 text-center truncate">{d.slice(5)}</div>)}
       </div>
    </div>
  );
};

/* =========================================================
   Student & Leader Workspace
   ========================================================= */
function ModernWorkspace({ user, onLogout, showNotification, btnPrimary, btnSecondary, linkStyle }) {
  const [activeChannel, setActiveChannel] = useState('chat'); 
  const [messages, setMessages] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [dailyData, setDailyData] = useState([]);
  const [inputText, setInputText] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [selectedAssignee, setSelectedAssignee] = useState(user.id);

  const messagesEndRef = useRef(null);
  const isLeader = user.role === 'Team Leader';

  const fetchData = async () => {
    if (!user.groupId) return;
    try {
      const [msgRes, taskRes, statRes, dailyRes] = await Promise.all([
        fetch(`${API_BASE_URL}/groups/${user.groupId}/messages`),
        fetch(`${API_BASE_URL}/groups/${user.groupId}/tasks`),
        fetch(`${API_BASE_URL}/groups/${user.groupId}/analytics`),
        fetch(`${API_BASE_URL}/groups/${user.groupId}/analytics/daily`)
      ]);
      setMessages(await msgRes.json());
      setTasks(await taskRes.json());
      setAnalytics(await statRes.json());
      setDailyData(await dailyRes.json());
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); 
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeChannel]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    try {
      const res = await fetch(`${API_BASE_URL}/interactions/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ groupId: user.groupId, senderId: user.id, messageContent: inputText })
      });
      const data = await res.json();
      if (res.ok) {
        if (data.ignored) {
          showNotification(data.reason === 'too_short' ? 'Message too short (ignored by tracker)' : 'Spam blocked (ignored by tracker)', 'error');
        } else {
           fetchData();
        }
        setInputText('');
      }
    } catch (err) { showNotification('Upload failed', 'error'); }
  };

  // English Confirmation Prompt for Deletion
  const handleDeleteMessage = async (logId) => {
    const isConfirmed = window.confirm("Delete? Once deleted, this message record will disappear and will not be included in the statistics...");
    if (isConfirmed) {
      try {
        const res = await fetch(`${API_BASE_URL}/messages/${logId}`, { method: 'DELETE' });
        if (res.ok) {
          showNotification("Message deleted successfully");
          fetchData(); 
        }
      } catch (error) { showNotification("Failed to delete message", "error"); }
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const assigneeIdToUse = isLeader ? selectedAssignee : user.id;
    try {
      const res = await fetch(`${API_BASE_URL}/groups/${user.groupId}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTaskTitle, assigneeId: assigneeIdToUse })
      });
      if (res.ok) {
        setNewTaskTitle(''); fetchData(); showNotification('Task created successfully!');
      }
    } catch (err) { showNotification('Failed to create task', 'error'); }
  };

  const handleTaskAction = async (taskId, newStatus) => {
    try {
      await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      showNotification(newStatus === 'Completed' ? 'Task Approved!' : 'Progress submitted!');
      fetchData();
    } catch (err) { showNotification('Action failed', 'error'); }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/tasks/${taskId}`, { method: 'DELETE' });
      if (res.ok) { showNotification('Task deleted successfully!'); fetchData(); }
    } catch (err) { showNotification('Error deleting task', 'error'); }
  };

  return (
    <div className="flex flex-col w-full h-screen bg-[#121212] text-[#E0E0E0] font-sans overflow-hidden">
      <header className="flex-none h-[72px] bg-[#1C1C1C] border-b border-[#2E2E2E] flex items-center justify-between px-6 z-20">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 border border-[#B89C72]/30 bg-[#B89C72]/10 rounded-xl flex items-center justify-center shadow-sm">
            <Activity className="w-5 h-5 text-[#B89C72]" />
          </div>
          <div>
            <h1 className="font-black text-[#E0E0E0] text-lg tracking-wide leading-tight">TeamSync</h1>
            <div className="text-xs text-[#888] font-semibold">{user.groupName || 'Unassigned Group'}</div>
          </div>
        </div>

        <nav className="hidden md:flex bg-[#121212] p-1.5 rounded-xl border border-[#2E2E2E] gap-1">
          <button onClick={() => setActiveChannel('chat')} className={`flex items-center px-5 py-2 rounded-lg text-sm font-bold transition-all duration-200 ${activeChannel === 'chat' ? 'bg-[#252525] text-[#E0E0E0] shadow-sm border border-[#333]' : 'text-[#888] hover:text-[#E0E0E0] hover:bg-[#1a1a1a] border border-transparent'}`}>
            <Hash className="w-4 h-4 mr-2" /> Discussion
          </button>
          <button onClick={() => setActiveChannel('tasks')} className={`flex items-center px-5 py-2 rounded-lg text-sm font-bold transition-all duration-200 ${activeChannel === 'tasks' ? 'bg-[#252525] text-[#E0E0E0] shadow-sm border border-[#333]' : 'text-[#888] hover:text-[#E0E0E0] hover:bg-[#1a1a1a] border border-transparent'}`}>
            <CheckSquare className="w-4 h-4 mr-2" /> Task Board
          </button>
          <button onClick={() => setActiveChannel('analytics')} className={`flex items-center px-5 py-2 rounded-lg text-sm font-bold transition-all duration-200 ${activeChannel === 'analytics' ? 'bg-[#252525] text-[#E0E0E0] shadow-sm border border-[#333]' : 'text-[#888] hover:text-[#E0E0E0] hover:bg-[#1a1a1a] border border-transparent'}`}>
            <BarChart2 className="w-4 h-4 mr-2" /> Analytics
          </button>
        </nav>

        <div className="flex items-center gap-5">
          <div className="flex items-center gap-3 text-right hidden sm:flex">
             <div className="flex flex-col justify-center">
               <span className="text-sm font-bold text-[#E0E0E0]">{user.name}</span>
               <span className="text-[11px] text-[#B89C72] font-semibold tracking-wider">{isLeader ? '👑 TEAM LEADER' : 'MEMBER'}</span>
             </div>
             <div className="w-10 h-10 rounded-full bg-[#252525] border border-[#333] flex items-center justify-center text-[#E0E0E0] font-bold">
                {user.name.charAt(0)}
             </div>
          </div>
          <button onClick={onLogout} className={`p-2.5 px-3 ${btnSecondary}`} title="Logout">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="md:hidden flex-none flex bg-[#1C1C1C] border-b border-[#2E2E2E] overflow-x-auto">
         <button onClick={() => setActiveChannel('chat')} className={`flex-1 py-4 text-xs font-bold text-center border-b-2 ${activeChannel === 'chat' ? 'border-[#B89C72] text-[#B89C72]' : 'border-transparent text-[#888]'}`}>Discussion</button>
         <button onClick={() => setActiveChannel('tasks')} className={`flex-1 py-4 text-xs font-bold text-center border-b-2 ${activeChannel === 'tasks' ? 'border-[#B89C72] text-[#B89C72]' : 'border-transparent text-[#888]'}`}>Tasks</button>
         <button onClick={() => setActiveChannel('analytics')} className={`flex-1 py-4 text-xs font-bold text-center border-b-2 ${activeChannel === 'analytics' ? 'border-[#B89C72] text-[#B89C72]' : 'border-transparent text-[#888]'}`}>Analytics</button>
      </div>

      <main className="flex-1 overflow-y-auto relative w-full">
        {activeChannel === 'chat' && (
          <div className="flex flex-col h-full">
            <div className="flex-none bg-[#1C1C1C]/60 border-b border-[#2E2E2E] py-2 px-6 flex justify-center backdrop-blur-md">
              <span className="text-[11px] text-[#888] font-bold flex items-center tracking-wider uppercase">
                <ShieldCheck className="w-3.5 h-3.5 mr-2 text-[#8BB892]" />
                Spam protection active. Metadata is logged securely.
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-6 lg:px-20 space-y-6">
              <div className="text-center my-10">
                <h1 className="text-3xl font-black text-[#E0E0E0] mb-3 font-serif">Group Discussion</h1>
                <p className="text-[#888] text-sm max-w-md mx-auto leading-relaxed">Coordinate workflows and record progress. Contributions are measured through objective engagement logs.</p>
              </div>

              <div className="max-w-4xl mx-auto space-y-4">
                {messages.map((msg, idx) => {
                  const isMe = msg.user_id === user.id;
                  const time = new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
                  
                  return (
                    <div key={idx} className={`group relative flex gap-4 p-4 rounded-xl border border-transparent hover:border-[#2E2E2E] hover:bg-[#1C1C1C] transition-colors`}>
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-lg shrink-0 shadow-sm border ${isMe ? 'bg-[#252525] border-[#333] text-[#B89C72]' : 'bg-[#1C1C1C] border-[#2E2E2E] text-[#8BB892]'}`}>
                        {msg.full_name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0 pr-8">
                        <div className="flex items-baseline gap-3 mb-1.5">
                          <span className={`font-bold text-[15px] ${isMe ? 'text-[#B89C72]' : 'text-[#E0E0E0]'} ${linkStyle}`}>{msg.full_name}</span>
                          <span className="text-xs text-[#666] font-medium">{time}</span>
                          {msg.role_type === 'Team Leader' && <span className="bg-[#B89C72]/10 border border-[#B89C72]/20 text-[#B89C72] text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider">Leader</span>}
                        </div>
                        <p className="text-[#CCC] text-[15px] leading-relaxed whitespace-pre-wrap">{msg.message_content}</p>
                        <span className="text-[10px] text-[#666] mt-2 block font-mono">Word count logged: {msg.char_count} chars</span>
                      </div>
                      
                      {/* Delete Message Button */}
                      {(isMe || isLeader) && (
                        <button 
                          onClick={() => handleDeleteMessage(msg.log_id)}
                          className="hidden group-hover:block absolute right-4 top-4 text-[#B87272]/70 hover:text-[#B87272] transition-colors"
                          title="Delete Message"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  )
                })}
                <div ref={messagesEndRef} className="h-4" />
              </div>
            </div>

            <div className="flex-none p-6 lg:px-20 max-w-5xl mx-auto w-full bg-[#121212]">
              <form onSubmit={handleSendMessage} className="bg-[#1C1C1C] rounded-xl p-2 flex items-center shadow-lg border border-[#333] focus-within:border-[#B89C72] transition-colors">
                <input
                  type="text" value={inputText} onChange={(e) => setInputText(e.target.value)}
                  placeholder={`Send a message to ${user.groupName}...`}
                  className="flex-1 bg-transparent border-none focus:outline-none text-[#E0E0E0] px-4 py-2.5 placeholder-[#666]"
                />
                <button type="submit" className={`px-4 py-2.5 ${btnPrimary}`}><Send className="w-4 h-4 mr-2" /> Send</button>
              </form>
            </div>
          </div>
        )}

        {activeChannel === 'tasks' && (
          <div className="p-6 lg:p-10 max-w-6xl mx-auto w-full">
            <h2 className="text-3xl font-black mb-3 text-[#E0E0E0] font-serif">Project Task Board</h2>
            <p className="text-[#888] text-sm mb-10">Create, assign, or claim tasks to coordinate group workflows.</p>
            
            <div className="bg-[#1C1C1C] p-6 lg:p-8 rounded-2xl border border-[#2E2E2E] mb-10 shadow-sm">
              <h3 className="text-sm font-bold mb-5 flex items-center text-[#B89C72] uppercase tracking-wider">
                <Plus className="w-4 h-4 mr-2"/> Create New Task
              </h3>
              <form onSubmit={handleCreateTask} className="flex flex-col sm:flex-row gap-4">
                <input type="text" placeholder="Task title (e.g. System Design)..." value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="flex-1 bg-[#121212] border border-[#333] rounded-lg px-4 py-3 text-sm text-[#E0E0E0] focus:outline-none focus:border-[#B89C72]" required />
                {isLeader ? (
                  <select value={selectedAssignee} onChange={(e) => setSelectedAssignee(e.target.value)} className="bg-[#121212] border border-[#333] rounded-lg px-4 py-3 text-sm text-[#E0E0E0] focus:outline-none focus:border-[#B89C72]">
                    {analytics.map(member => <option key={member.user_id} value={member.user_id}>Assign to: {member.full_name}</option>)}
                  </select>
                ) : (
                  <div className="bg-[#121212] border border-[#333] rounded-lg px-5 py-3 text-sm text-[#888] flex items-center font-bold">Assign to: Yourself</div>
                )}
                <button type="submit" className={`px-8 py-3 ${btnPrimary}`}>{isLeader ? 'Assign Task' : 'Claim Task'}</button>
              </form>
            </div>

            <div className="grid gap-4">
              {tasks.length === 0 ? <div className="text-[#666] italic text-center py-12 border border-dashed border-[#333] rounded-2xl">No tasks created yet.</div> : tasks.map(task => {
                const isMyTask = task.assignee_id === user.id;
                let borderStyle = task.status === 'Waiting for Approval' ? "border-[#B89C72]/40 bg-[#B89C72]/5" : task.status === 'Completed' ? "border-[#8BB892]/40 bg-[#8BB892]/5" : "border-[#2E2E2E] bg-[#1C1C1C]";
                let badgeStyle = task.status === 'Waiting for Approval' ? "bg-[#B89C72]/20 text-[#B89C72] border border-[#B89C72]/30" : task.status === 'Completed' ? "bg-[#8BB892]/20 text-[#8BB892] border border-[#8BB892]/30" : "bg-[#252525] text-[#888]";

                return (
                  <div key={task.task_id} className={`p-6 rounded-2xl border ${borderStyle} flex flex-col md:flex-row justify-between items-start md:items-center gap-5 transition-all`}>
                    <div className="flex-1">
                      <h4 className={`font-bold text-lg mb-2 text-[#E0E0E0] ${linkStyle}`}>{task.title}</h4>
                      <p className="text-sm text-[#888] flex items-center font-medium">
                        <UserCircle2 className="w-4 h-4 mr-2 opacity-70" /> Assignee: <span className="ml-1 text-[#CCC]">{task.assignee_name}</span>
                      </p>
                    </div>
                    
                    <div className="flex items-center flex-wrap gap-3 self-end md:self-auto">
                      <span className={`text-[11px] font-bold px-3 py-1.5 rounded uppercase tracking-wider ${badgeStyle}`}>{task.status}</span>
                      {isMyTask && task.status === 'Pending' && <button onClick={() => handleTaskAction(task.task_id, 'Waiting for Approval')} className={`px-4 py-2 ${btnPrimary}`}>Submit</button>}
                      {isLeader && task.status === 'Waiting for Approval' && <button onClick={() => handleTaskAction(task.task_id, 'Completed')} className={`px-4 py-2 ${btnSecondary} !text-[#8BB892] hover:!border-[#8BB892]`}><CheckCircle2 className="w-4 h-4 mr-2"/> Approve</button>}
                      {isLeader && <button onClick={() => handleDeleteTask(task.task_id)} className={`px-3 py-2 ${btnSecondary} !text-[#B87272] hover:!border-[#B87272]`} title="Delete Task"><Trash2 className="w-4 h-4" /></button>}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {activeChannel === 'analytics' && (
          <div className="p-6 lg:p-10 max-w-6xl mx-auto w-full">
             <h2 className="text-3xl font-black mb-3 text-[#E0E0E0] font-serif">Collaboration Analytics</h2>
             <p className="text-[#888] text-sm mb-10 font-medium">Quantitative transparency metrics to verify involvement.</p>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {analytics.map((member, idx) => (
                 <div key={idx} className="bg-[#1C1C1C] p-6 rounded-2xl flex flex-col justify-between border border-[#2E2E2E] hover:border-[#444] transition-colors gap-6">
                   <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-[#252525] border border-[#333] rounded-full flex items-center justify-center font-bold text-[#E0E0E0] text-lg shadow-sm">
                        {member.full_name.charAt(0)}
                     </div>
                     <div>
                       <div className={`font-bold text-[#E0E0E0] text-lg ${linkStyle}`}>{member.full_name}</div>
                       <div className="text-xs text-[#B89C72] font-bold uppercase tracking-wider mt-1">{member.role_type}</div>
                     </div>
                   </div>
                   
                   <div className="flex gap-4">
                     <div className="flex-1 bg-[#121212] border border-[#333] px-5 py-3 rounded-xl">
                       <div className="text-[#666] text-[10px] font-bold uppercase tracking-wider mb-1.5">Total Msgs</div>
                       <div className="font-mono text-[#E0E0E0] font-black text-2xl">{member.frequency || 0}</div>
                     </div>
                     <div className="flex-1 bg-[#121212] border border-[#333] px-5 py-3 rounded-xl">
                       <div className="text-[#666] text-[10px] font-bold uppercase tracking-wider mb-1.5">Total Chars</div>
                       <div className="font-mono text-[#E0E0E0] font-black text-2xl">{member.total_contribution || 0}</div>
                     </div>
                   </div>
                 </div>
               ))}
             </div>
             {renderActivityChart(analytics, dailyData)}
          </div>
        )}
      </main>
    </div>
  );
}

/* =========================================================
   Instructor Dashboard (Added dedicated User Management Tab)
   ========================================================= */
function InstructorDashboard({ user, onLogout, showNotification, btnPrimary, btnSecondary, linkStyle }) {
  const [overview, setOverview] = useState([]);
  const [logs, setLogs] = useState([]);
  const [activeTab, setActiveTab] = useState('overview'); 
  
  // Group Management State
  const [groupIdToManage, setGroupIdToManage] = useState(null);
  const [groupMembers, setGroupMembers] = useState([]);
  const [newUserId, setNewUserId] = useState('');
  const [confirmClearChat, setConfirmClearChat] = useState(false);
  const [groupAnalyticsCache, setGroupAnalyticsCache] = useState({});

  // User Management State (Register/Delete)
  const [newRegUser, setNewRegUser] = useState({ id: '', name: '', role: 'Team Member', password: '' });
  const [deleteTargetId, setDeleteTargetId] = useState('');

  const fetchDashboard = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/dashboard/overview`);
      setOverview(await res.json());
      const logRes = await fetch(`${API_BASE_URL}/interactions/logs`);
      setLogs(await logRes.json());
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchDashboard(); }, []);

  const fetchGroupAnalytics = async (groupId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/groups/${groupId}/analytics`);
      const dailyRes = await fetch(`${API_BASE_URL}/groups/${groupId}/analytics/daily`);
      if (res.ok && dailyRes.ok) {
        const data = await res.json();
        const dailyData = await dailyRes.json();
        setGroupAnalyticsCache(prev => ({ ...prev, [groupId]: { data, dailyData } }));
        showNotification(`Team Analytics & Chart loaded.`);
      }
    } catch (err) { showNotification('Failed to fetch analytics', 'error'); }
  };

  const loadGroupMembers = async (groupId) => {
    setGroupIdToManage(groupId);
    setConfirmClearChat(false); 
    const statRes = await fetch(`${API_BASE_URL}/groups/${groupId}/analytics`);
    setGroupMembers(await statRes.json());
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    await fetch(`${API_BASE_URL}/groups`, { 
        method: 'POST', headers: {'Content-Type': 'application/json'}, 
        body: JSON.stringify({groupName: e.target.groupName.value, leaderId: e.target.leaderId.value}) 
    });
    showNotification('Group created!'); fetchDashboard(); e.target.reset();
  };

  const handleDeleteGroup = async (groupId) => {
    await fetch(`${API_BASE_URL}/groups/${groupId}`, { method: 'DELETE' });
    showNotification('Group deleted!'); fetchDashboard();
    if(groupIdToManage === groupId) setGroupIdToManage(null);
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    await fetch(`${API_BASE_URL}/groups/${groupIdToManage}/members`, { 
        method: 'POST', headers: {'Content-Type': 'application/json'}, 
        body: JSON.stringify({userId: newUserId}) 
    });
    showNotification('Member added to group!'); setNewUserId(''); loadGroupMembers(groupIdToManage);
  };

  const handleRemoveMember = async (userId) => {
    await fetch(`${API_BASE_URL}/groups/${groupIdToManage}/members/${userId}`, { method: 'DELETE' });
    showNotification('Member removed!'); loadGroupMembers(groupIdToManage);
  };

  const handleClearChatHistory = async () => {
    try {
      await fetch(`${API_BASE_URL}/groups/${groupIdToManage}/messages`, { method: 'DELETE' });
      showNotification('Chat logs wiped for this group.'); setConfirmClearChat(false); fetchDashboard();
    } catch (err) { showNotification('Failed to wipe logs', 'error'); }
  };

  // --- Account Registration and Deletion (New Features) ---
  const handleRegisterUser = async () => {
    if (!newRegUser.id || !newRegUser.name || !newRegUser.password) return showNotification("Please fill in all fields", "error");
    try {
      const res = await fetch(`${API_BASE_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRegUser)
      });
      if (res.ok) {
        showNotification("Account registered successfully!");
        setNewRegUser({ id: '', name: '', role: 'Team Member', password: '' });
      } else {
        showNotification("Account might already exist", "error");
      }
    } catch (e) { showNotification("Server error", "error"); }
  };

  const handleDeleteAccount = async () => {
    if (!deleteTargetId.trim()) return showNotification("Please enter target User ID", "error");
    const isConfirmed = window.confirm(`Are you sure you want to permanently delete account ${deleteTargetId}? This action cannot be undone and will delete their group data/messages.`);
    
    if (isConfirmed) {
      try {
        const res = await fetch(`${API_BASE_URL}/users/${deleteTargetId}`, { method: 'DELETE' });
        if (res.ok) {
          showNotification(`Account ${deleteTargetId} deleted successfully`);
          setDeleteTargetId('');
          fetchDashboard(); 
        } else {
          showNotification("User not found", "error");
        }
      } catch (e) { showNotification("Deletion failed", "error"); }
    }
  };

  return (
    <div className="flex flex-col w-full h-screen bg-[#121212] text-[#E0E0E0] font-sans overflow-hidden">
      
      <header className="flex-none h-[72px] bg-[#1C1C1C] border-b border-[#2E2E2E] flex items-center justify-between px-6 z-20">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 border border-[#8BB892]/30 bg-[#8BB892]/10 rounded-xl flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-5 h-5 text-[#8BB892]" />
          </div>
          <div>
            <h1 className="font-black text-[#E0E0E0] text-lg tracking-wide leading-tight">TeamSync</h1>
            <div className="text-xs text-[#8BB892] font-semibold tracking-wider uppercase">Instructor Console</div>
          </div>
        </div>

        {/* 3 Tabs Restored and Added */}
        <nav className="hidden md:flex bg-[#121212] p-1.5 rounded-xl border border-[#2E2E2E] gap-1">
          <button onClick={() => setActiveTab('overview')} className={`flex items-center px-5 py-2 rounded-lg text-sm font-bold transition-all duration-200 ${activeTab === 'overview' ? 'bg-[#252525] text-[#E0E0E0] shadow-sm border border-[#333]' : 'text-[#888] hover:text-[#E0E0E0] hover:bg-[#1a1a1a] border border-transparent'}`}>
            <Activity className="w-4 h-4 mr-2" /> Dashboard
          </button>
          <button onClick={() => setActiveTab('group_manage')} className={`flex items-center px-5 py-2 rounded-lg text-sm font-bold transition-all duration-200 ${activeTab === 'group_manage' ? 'bg-[#252525] text-[#E0E0E0] shadow-sm border border-[#333]' : 'text-[#888] hover:text-[#E0E0E0] hover:bg-[#1a1a1a] border border-transparent'}`}>
            <Settings className="w-4 h-4 mr-2" /> Groups Mgmt
          </button>
          <button onClick={() => setActiveTab('user_manage')} className={`flex items-center px-5 py-2 rounded-lg text-sm font-bold transition-all duration-200 ${activeTab === 'user_manage' ? 'bg-[#252525] text-[#E0E0E0] shadow-sm border border-[#333]' : 'text-[#888] hover:text-[#E0E0E0] hover:bg-[#1a1a1a] border border-transparent'}`}>
            <Users className="w-4 h-4 mr-2" /> Users Mgmt
          </button>
        </nav>

        <div className="flex items-center gap-5">
          <div className="flex items-center gap-3 text-right hidden sm:flex">
             <div className="flex flex-col justify-center">
               <span className="text-sm font-bold text-[#E0E0E0]">{user.name}</span>
               <span className="text-[11px] text-[#888] font-semibold tracking-wider">INSTRUCTOR</span>
             </div>
             <div className="w-10 h-10 rounded-full bg-[#252525] border border-[#333] flex items-center justify-center text-[#E0E0E0] font-bold">
                {user.name.charAt(0)}
             </div>
          </div>
          <button onClick={onLogout} className={`p-2.5 px-3 ${btnSecondary}`} title="Logout">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="md:hidden flex-none flex bg-[#1C1C1C] border-b border-[#2E2E2E]">
         <button onClick={() => setActiveTab('overview')} className={`flex-1 py-4 text-xs font-bold text-center border-b-2 ${activeTab === 'overview' ? 'border-[#8BB892] text-[#8BB892]' : 'border-transparent text-[#888]'}`}>Dash</button>
         <button onClick={() => setActiveTab('group_manage')} className={`flex-1 py-4 text-xs font-bold text-center border-b-2 ${activeTab === 'group_manage' ? 'border-[#8BB892] text-[#8BB892]' : 'border-transparent text-[#888]'}`}>Groups</button>
         <button onClick={() => setActiveTab('user_manage')} className={`flex-1 py-4 text-xs font-bold text-center border-b-2 ${activeTab === 'user_manage' ? 'border-[#8BB892] text-[#8BB892]' : 'border-transparent text-[#888]'}`}>Users</button>
      </div>

      <main className="flex-1 overflow-y-auto relative w-full p-6 lg:p-10">
        
        {/* Tab 1: Global Overview */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto w-full">
            <div className="lg:col-span-2 space-y-6">
              <h2 className="text-3xl font-black mb-8 text-[#E0E0E0] font-serif">Class Project Overview</h2>
              {overview.map(group => {
                const isActive = group.isActive;
                const cache = groupAnalyticsCache[group.group_id];
                const silentMembers = group.silentMembers || [];

                return (
                  <div key={group.group_id} className="p-7 rounded-2xl border border-[#2E2E2E] bg-[#1C1C1C] hover:border-[#444] transition-colors shadow-sm">
                    <div className="flex justify-between items-start mb-5">
                      <div>
                        <h3 className={`font-black text-2xl text-[#E0E0E0] ${linkStyle} mb-1`}>{group.group_name}</h3>
                        <p className="text-sm text-[#888]">Leader: <span className="font-bold text-[#CCC]">{group.leader_name}</span></p>
                      </div>
                      <div className="flex flex-col items-end">
                        <div className={`px-4 py-2 rounded-lg text-[10px] font-bold border uppercase tracking-wider ${isActive ? 'bg-[#8BB892]/10 text-[#8BB892] border-[#8BB892]/30' : 'bg-[#B87272]/10 text-[#B87272] border-[#B87272]/30'}`}>
                          {group.healthStatus}
                        </div>
                        {/* Display specific silent members explicitly */}
                        {!isActive && silentMembers.length > 0 && (
                           <div className="mt-3 text-xs text-[#B87272] bg-[#B87272]/10 px-3 py-1.5 rounded-lg border border-[#B87272]/20 font-bold">
                             Alert: Silent Members ({silentMembers.join(', ')})
                           </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-6 mt-8">
                      <div className="flex-1">
                        <div className="flex justify-between text-xs font-bold text-[#666] mb-2 uppercase tracking-wider">
                          <span>Task Progress</span>
                          <span className="text-[#B89C72]">{group.progress}%</span>
                        </div>
                        <div className="h-2.5 bg-[#121212] rounded-full overflow-hidden border border-[#333]">
                          <div className="h-full bg-[#B89C72] transition-all duration-500" style={{width: `${group.progress}%`}}></div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-[#333]">
                      <button onClick={() => fetchGroupAnalytics(group.group_id)} className={`px-5 py-2.5 text-sm ${btnSecondary}`}>
                        <BarChart2 className="w-4 h-4 mr-2" /> View Detailed Analytics & Charts
                      </button>

                      {cache && cache.data && (
                        <div className="mt-5 animate-in slide-in-from-top-2 space-y-6">
                          <div className="bg-[#121212] rounded-xl p-6 border border-[#2E2E2E]">
                            <h4 className="text-[11px] font-bold text-[#666] uppercase tracking-wider mb-5">Group Contribution Metrics</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                              {cache.data.map(m => (
                                <div key={m.user_id} className="bg-[#1C1C1C] p-4 rounded-xl border border-[#333]">
                                  <div className="font-bold text-[#E0E0E0] mb-1">{m.full_name}</div>
                                  <div className="text-[10px] text-[#B89C72] mb-4 uppercase font-bold tracking-wider">{m.role_type}</div>
                                  <div className="text-xs flex justify-between mb-2 text-[#888]">
                                    <span>Msgs:</span><span className="font-mono text-[#E0E0E0] font-bold">{m.frequency}</span>
                                  </div>
                                  <div className="text-xs flex justify-between text-[#888]">
                                    <span>Total Chars:</span><span className="font-mono text-[#E0E0E0] font-bold">{m.total_contribution}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                          {/* Rendering the chart in Professor's View too */}
                          {renderActivityChart(cache.data, cache.dailyData)}
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
            
            <div className="lg:col-span-1">
              <div className="bg-[#1C1C1C] rounded-2xl border border-[#2E2E2E] p-7 shadow-sm sticky top-0">
                <h2 className="text-[#8BB892] font-bold text-sm tracking-widest uppercase mb-5 flex items-center">
                  <Lock className="w-4 h-4 mr-2"/> Privacy Boundary
                </h2>
                <p className="text-sm text-[#888] mb-6 pb-6 border-b border-[#333] leading-relaxed">
                  System strictly monitors metrics and filters out spam to maintain objective grading while protecting student text privacy.
                </p>
                <div className="space-y-5 max-h-[55vh] overflow-y-auto pr-2 scroll-smooth">
                  {logs.map(log => (
                    <div key={log.log_id} className="text-sm font-mono leading-relaxed text-[#666] border-b border-[#333] pb-5 last:border-0">
                      <div className="flex items-center gap-2 mb-2">
                        <Clock className="w-3.5 h-3.5" />
                        <span className="text-[#B89C72] font-bold text-[11px] uppercase tracking-wider">[{log.group_name}]</span>
                      </div>
                      <div className="text-[#999]">
                        <span className={`text-[#E0E0E0] font-semibold ${linkStyle}`}>{log.full_name}</span> uploaded interaction. <br/>
                        <span className="text-[#8BB892] bg-[#8BB892]/10 border border-[#8BB892]/20 px-2 py-0.5 rounded inline-block mt-2 font-bold text-xs">Logged: {log.char_count} chars</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Group Management (RESTORED ORIGINAL FUNCTIONALITY) */}
        {activeTab === 'group_manage' && (
          <div className="max-w-6xl mx-auto w-full space-y-10">
             <h2 className="text-3xl font-black text-[#E0E0E0] font-serif">Groups Management</h2>
             
             <div className="bg-[#1C1C1C] p-8 rounded-2xl border border-[#2E2E2E] shadow-sm">
                <h3 className="text-lg font-bold text-[#E0E0E0] mb-6 flex items-center"><Plus className="w-5 h-5 mr-2 text-[#B89C72]"/>Create New Group</h3>
                <form onSubmit={handleCreateGroup} className="flex flex-col sm:flex-row gap-5">
                  <input name="groupName" placeholder="Group Name" required className="flex-1 bg-[#121212] border border-[#333] text-[#E0E0E0] px-5 py-3 rounded-xl focus:outline-none focus:border-[#B89C72] text-sm" />
                  <input name="leaderId" placeholder="Leader User ID (e.g. L001)" required className="flex-1 bg-[#121212] border border-[#333] text-[#E0E0E0] px-5 py-3 rounded-xl focus:outline-none focus:border-[#B89C72] text-sm" />
                  <button type="submit" className={`px-10 py-3 ${btnPrimary}`}>Create</button>
                </form>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="bg-[#1C1C1C] border border-[#2E2E2E] rounded-2xl overflow-hidden shadow-sm h-fit">
                  <div className="p-5 bg-[#121212] font-bold text-[#E0E0E0] border-b border-[#333] uppercase tracking-wider text-sm flex items-center">
                     <Settings className="w-4 h-4 mr-3 text-[#888]"/> Select Target Group
                  </div>
                  <div className="p-3">
                    {overview.map(g => (
                      <div key={g.group_id} className={`flex justify-between items-center p-4 rounded-xl transition-colors ${groupIdToManage === g.group_id ? 'bg-[#252525] border border-[#333]' : 'hover:bg-[#252525]/50 border border-transparent'}`}>
                        <div onClick={() => loadGroupMembers(g.group_id)} className={`text-[#E0E0E0] flex-1 font-bold ${linkStyle}`}>{g.group_name}</div>
                        <button onClick={() => handleDeleteGroup(g.group_id)} className={`p-2.5 px-3 ${btnSecondary} !text-[#B87272] hover:!border-[#B87272]`} title="Delete Group">
                          <Trash2 className="w-4 h-4"/>
                        </button>
                      </div>
                    ))}
                  </div>
               </div>

               {groupIdToManage && (
                 <div className="space-y-8">
                   <div className="bg-[#1C1C1C] border border-[#2E2E2E] rounded-2xl overflow-hidden shadow-sm">
                      <div className="p-5 bg-[#121212] font-bold text-[#E0E0E0] border-b border-[#333] uppercase tracking-wider text-sm flex items-center">
                        <UserCircle2 className="w-4 h-4 mr-3 text-[#888]"/> Member Management
                      </div>
                      <div className="p-5 border-b border-[#333] bg-[#1a1a1a]">
                         <form onSubmit={handleAddMember} className="flex gap-4">
                           <input value={newUserId} onChange={e=>setNewUserId(e.target.value)} placeholder="User ID (e.g. M001)" required className="flex-1 bg-[#121212] border border-[#333] text-[#E0E0E0] px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-[#B89C72]" />
                           <button type="submit" className={`px-6 py-2.5 ${btnSecondary}`}>Add</button>
                         </form>
                      </div>
                      <div className="p-3">
                        {groupMembers.map(m => (
                          <div key={m.user_id} className="flex justify-between items-center p-4 hover:bg-[#252525] rounded-xl transition-colors">
                            <div>
                              <div className={`text-[#E0E0E0] font-bold text-sm mb-1 ${linkStyle}`}>{m.full_name}</div>
                              <div className="text-[11px] text-[#B89C72] uppercase tracking-wider font-bold">{m.role_type}</div>
                            </div>
                            <button onClick={() => handleRemoveMember(m.user_id)} className={`p-2.5 px-3 ${btnSecondary} !text-[#B87272] hover:!border-[#B87272]`} title="Remove Member">
                              <Trash2 className="w-4 h-4"/>
                            </button>
                          </div>
                        ))}
                      </div>
                   </div>

                   <div className="bg-[#B87272]/5 border border-[#B87272]/20 rounded-2xl overflow-hidden shadow-sm">
                      <div className="p-5 bg-[#B87272]/10 font-bold text-[#B87272] border-b border-[#B87272]/20 uppercase tracking-wider text-sm flex items-center">
                        <AlertTriangle className="w-4 h-4 mr-3" /> Danger Zone
                      </div>
                      <div className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                        <div>
                           <div className="text-[#E0E0E0] font-bold text-sm mb-1">Clear Interaction Logs</div>
                           <div className="text-xs text-[#B87272]/80 leading-relaxed max-w-[200px]">Wipes all tracking metrics and conversations for this group permanently.</div>
                        </div>
                        
                        {!confirmClearChat ? (
                           <button onClick={() => setConfirmClearChat(true)} className={`w-full sm:w-auto px-5 py-3 ${btnSecondary} !border-[#B87272]/40 !text-[#B87272] hover:!bg-[#B87272] hover:!text-white`}>
                             <Eraser className="w-4 h-4 mr-2" /> Wipe Data
                           </button>
                        ) : (
                           <div className="flex items-center gap-3 w-full sm:w-auto justify-center bg-[#121212] border border-[#B87272]/50 p-2 rounded-xl">
                             <span className="text-xs font-bold text-white ml-2">Are you sure?</span>
                             <button onClick={handleClearChatHistory} className="bg-[#B87272] hover:bg-[#a06060] text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors">Confirm</button>
                             <button onClick={() => setConfirmClearChat(false)} className="bg-transparent text-[#888] hover:text-[#E0E0E0] px-4 py-2 rounded-lg text-sm font-bold transition-colors">Cancel</button>
                           </div>
                        )}
                      </div>
                   </div>
                 </div>
               )}
             </div>
          </div>
        )}

        {/* Tab 3: Users Management (NEW FEATURE ADDED) */}
        {activeTab === 'user_manage' && (
          <div className="max-w-6xl mx-auto w-full space-y-10">
             <h2 className="text-3xl font-black text-[#E0E0E0] font-serif">Global Users Management</h2>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="bg-[#1C1C1C] p-8 rounded-2xl border border-[#2E2E2E] shadow-sm">
                  <h3 className="text-lg font-bold text-[#E0E0E0] mb-6 flex items-center"><UserCircle2 className="w-5 h-5 mr-2 text-[#8BB892]"/>Register Account</h3>
                  <div className="space-y-4">
                    <input type="text" placeholder="User ID (e.g., M009)" className="w-full bg-[#121212] border border-[#333] text-[#E0E0E0] px-5 py-3 rounded-xl focus:outline-none focus:border-[#8BB892] text-sm" value={newRegUser.id} onChange={e => setNewRegUser({...newRegUser, id: e.target.value})} />
                    <input type="text" placeholder="Full Name" className="w-full bg-[#121212] border border-[#333] text-[#E0E0E0] px-5 py-3 rounded-xl focus:outline-none focus:border-[#8BB892] text-sm" value={newRegUser.name} onChange={e => setNewRegUser({...newRegUser, name: e.target.value})} />
                    <input type="text" placeholder="Password" className="w-full bg-[#121212] border border-[#333] text-[#E0E0E0] px-5 py-3 rounded-xl focus:outline-none focus:border-[#8BB892] text-sm" value={newRegUser.password} onChange={e => setNewRegUser({...newRegUser, password: e.target.value})} />
                    <select className="w-full bg-[#121212] border border-[#333] text-[#E0E0E0] px-5 py-3 rounded-xl focus:outline-none focus:border-[#8BB892] text-sm" value={newRegUser.role} onChange={e => setNewRegUser({...newRegUser, role: e.target.value})}>
                      <option value="Team Member">Team Member</option>
                      <option value="Team Leader">Team Leader</option>
                    </select>
                    <button onClick={handleRegisterUser} className={`w-full py-3 mt-2 ${btnPrimary} !bg-[#8BB892] hover:!bg-[#7aa881] !text-black`}>Register User</button>
                  </div>
               </div>

               <div className="bg-[#B87272]/5 p-8 rounded-2xl border border-[#B87272]/30 shadow-sm flex flex-col">
                  <h3 className="text-lg font-bold text-[#B87272] mb-3 flex items-center"><Trash2 className="w-5 h-5 mr-2"/>Delete Account</h3>
                  <p className="text-[#888] text-xs mb-6 leading-relaxed">Directly enter the User ID to permanently delete the account and all associated messages. <strong className="text-[#B87272]">This action cannot be undone.</strong></p>
                  
                  <div className="mt-auto space-y-4">
                    <input 
                      type="text" 
                      placeholder="Enter Target User ID (e.g. M001)" 
                      className="w-full bg-[#121212] border border-[#B87272]/50 text-[#E0E0E0] px-5 py-3 rounded-xl focus:outline-none focus:border-[#B87272] text-sm" 
                      value={deleteTargetId} 
                      onChange={e => setDeleteTargetId(e.target.value.trim())} 
                    />
                    <button onClick={handleDeleteAccount} className="w-full bg-[#B87272] hover:bg-[#a06060] text-white font-bold py-3 rounded-xl transition-colors">
                      Permanent Delete
                    </button>
                  </div>
               </div>
             </div>
          </div>
        )}
      </main>
    </div>
  );
}