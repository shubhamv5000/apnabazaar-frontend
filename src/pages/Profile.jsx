import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [newAddress, setNewAddress] = useState({ fullName: '', phone: '', street: '', landmark: '', city: '', state: '', pincode: '' });
  const navigate = useNavigate();

  useEffect(() => {
    const loggedInUser = JSON.parse(localStorage.getItem('user'));
    if (!loggedInUser) {
      alert("Please Sign-In first to access account options!");
      navigate('/login');
      return;
    }
    setUser(loggedInUser);

    const savedAddresses = JSON.parse(localStorage.getItem(`addresses_${loggedInUser.id}`)) || [];
    setAddresses(savedAddresses);
  }, [navigate]);

  const handleAddAddress = (e) => {
    e.preventDefault();
    const updatedList = [...addresses, { ...newAddress, id: `addr_${Date.now()}` }];
    setAddresses(updatedList);
    localStorage.setItem(`addresses_${user.id}`, JSON.stringify(updatedList));
    
    setNewAddress({ fullName: '', phone: '', street: '', landmark: '', city: '', state: '', pincode: '' });
    alert("Address saved to profile configuration successfully!");
  };

  const handleDeleteAddress = (addressId) => {
    if (window.confirm("Remove this saved address option permanently?")) {
      const updatedList = addresses.filter(addr => addr.id !== addressId);
      setAddresses(updatedList);
      localStorage.setItem(`addresses_${user.id}`, JSON.stringify(updatedList));
    }
  };

  if (!user) return <div className="text-center py-20 text-sm text-slate-400">Syncing Identity Nodes...</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 text-white animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="bg-[#111827] p-6 rounded-2xl border border-slate-800 h-fit text-center flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-indigo-600 font-black text-2xl flex items-center justify-center border border-indigo-500/30 mb-4 shadow-lg shadow-indigo-600/10">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <h3 className="text-xl font-black text-slate-100 tracking-tight">{user.name}</h3>
          <p className="text-xs text-slate-400 font-mono mt-1">{user.email}</p>
          <span className="mt-4 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold rounded-lg uppercase tracking-wider">
            Marketplace {user.role} Node
          </span>
          <div className="w-full border-t border-slate-800/80 mt-6 pt-4 text-left">
            <button onClick={() => navigate('/orders')} className="w-full bg-[#1f2937] hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold py-2.5 rounded-xl transition cursor-pointer">
              View Order Purchase History
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-[#111827] p-6 rounded-2xl border border-slate-800">
            <h3 className="text-lg font-bold border-b border-slate-800 pb-2 mb-4 text-slate-300">Add New Shipping Address</h3>
            <form onSubmit={handleAddAddress} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input type="text" placeholder="Full Contact Name" required className="p-2.5 bg-[#1f2937] border border-slate-700 rounded-xl text-white text-sm outline-none focus:border-yellow-500 transition" value={newAddress.fullName} onChange={(e) => setNewAddress({...newAddress, fullName: e.target.value})} />
                <input type="tel" placeholder="10-Digit Mobile Phone" required className="p-2.5 bg-[#1f2937] border border-slate-700 rounded-xl text-white text-sm outline-none focus:border-yellow-500 transition" value={newAddress.phone} onChange={(e) => setNewAddress({...newAddress, phone: e.target.value})} />
              </div>
              <input type="text" placeholder="Flat, House number, Building / Street Area" required className="w-full p-2.5 bg-[#1f2937] border border-slate-700 rounded-xl text-white text-sm outline-none focus:border-yellow-500 transition" value={newAddress.street} onChange={(e) => setNewAddress({...newAddress, street: e.target.value})} />
              <input type="text" placeholder="Nearby Landmark (Optional)" className="w-full p-2.5 bg-[#1f2937] border border-slate-700 rounded-xl text-white text-sm outline-none focus:border-yellow-500 transition" value={newAddress.landmark} onChange={(e) => setNewAddress({...newAddress, landmark: e.target.value})} />
              <div className="grid grid-cols-3 gap-2">
                <input type="text" placeholder="City" required className="p-2.5 bg-[#1f2937] border border-slate-700 rounded-xl text-white text-sm outline-none" value={newAddress.city} onChange={(e) => setNewAddress({...newAddress, city: e.target.value})} />
                <input type="text" placeholder="State" required className="p-2.5 bg-[#1f2937] border border-slate-700 rounded-xl text-white text-sm outline-none" value={newAddress.state} onChange={(e) => setNewAddress({...newAddress, state: e.target.value})} />
                <input type="number" placeholder="Pincode" required className="p-2.5 bg-[#1f2937] border border-slate-700 rounded-xl text-white text-sm outline-none" value={newAddress.pincode} onChange={(e) => setNewAddress({...newAddress, pincode: e.target.value})} />
              </div>
              <button type="submit" className="bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-500 hover:to-amber-600 text-slate-950 px-6 py-2.5 rounded-xl text-xs font-black tracking-wide shadow-md cursor-pointer transition">
                SAVE NEW ADDRESS
              </button>
            </form>
          </div>

          <div className="bg-[#111827] p-6 rounded-2xl border border-slate-800">
            <h3 className="text-lg font-bold border-b border-slate-800 pb-2 mb-4 text-slate-300">Your Saved Shipping Nodes</h3>
            {addresses.length === 0 ? (
              <p className="text-slate-500 text-sm py-4">No structural shipping configurations saved yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div key={addr.id} className="bg-[#1f2937]/50 border border-slate-800 p-4 rounded-xl flex flex-col justify-between relative group hover:border-indigo-500/20 transition">
                    <div>
                      <h4 className="font-bold text-sm text-slate-200">{addr.fullName}</h4>
                      <p className="text-xs text-slate-400 mt-1 font-mono">📱 Phone: {addr.phone}</p>
                      <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                        {addr.street}, {addr.landmark ? addr.landmark + ', ' : ''}{addr.city}, {addr.state} - <span className="font-bold text-yellow-400">{addr.pincode}</span>
                      </p>
                    </div>
                    <div className="mt-4 border-t border-slate-800/80 pt-3 flex justify-end">
                      <button 
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-2.5 py-1 rounded-md text-[10px] font-bold transition cursor-pointer"
                      >
                        Delete Node
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default Profile;
