import React, { useState } from 'react';
import { Plan } from '../types';
import { appStore } from '../services/store';
import { Plus, Trash2, Edit, Save, Check, X } from 'lucide-react';

const AdminPlans: React.FC = () => {
  const [plans, setPlans] = useState<Plan[]>(appStore.getPlans());
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const defaultPlan: Plan = {
      id: '',
      name: 'New Plan',
      price: 0,
      dailyLimit: 10,
      linkExpirationDays: null,
      allowCustomDomains: false,
      features: ['Basic Feature'],
      isPopular: false
  };
  
  // State for new plan creation
  const [newPlanData, setNewPlanData] = useState<Plan>(defaultPlan);

  const handleEdit = (plan: Plan) => {
    setEditingPlan({ ...plan });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this plan? Note: Users on this plan might experience issues if not migrated.')) {
        appStore.deletePlan(id);
        setPlans(appStore.getPlans());
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPlan) {
        appStore.savePlan(editingPlan);
    } else {
        // Creating new
        const id = newPlanData.name.toLowerCase().replace(/\s+/g, '-');
        appStore.savePlan({ ...newPlanData, id });
    }
    setPlans(appStore.getPlans());
    setIsModalOpen(false);
    setEditingPlan(null);
    setNewPlanData(defaultPlan);
  };

  const handleFeatureChange = (index: number, value: string) => {
      const target = editingPlan || newPlanData;
      const updatedFeatures = [...target.features];
      updatedFeatures[index] = value;
      if(editingPlan) setEditingPlan({ ...editingPlan, features: updatedFeatures });
      else setNewPlanData({ ...newPlanData, features: updatedFeatures });
  };

  const addFeature = () => {
      const target = editingPlan || newPlanData;
      const updatedFeatures = [...target.features, 'New Feature'];
      if(editingPlan) setEditingPlan({ ...editingPlan, features: updatedFeatures });
      else setNewPlanData({ ...newPlanData, features: updatedFeatures });
  };

  const removeFeature = (index: number) => {
      const target = editingPlan || newPlanData;
      const updatedFeatures = target.features.filter((_, i) => i !== index);
      if(editingPlan) setEditingPlan({ ...editingPlan, features: updatedFeatures });
      else setNewPlanData({ ...newPlanData, features: updatedFeatures });
  };

  const activePlan = editingPlan || newPlanData;

  return (
    <div>
       <div className="flex items-center justify-between mb-6">
        <div>
           <h1 className="text-2xl font-bold text-gray-900">Membership Plans</h1>
           <p className="text-sm text-gray-500">Configure pricing, limits, and features.</p>
        </div>
        <button 
           onClick={() => { setEditingPlan(null); setIsModalOpen(true); }}
           className="bg-primary-600 text-white px-4 py-2 rounded-lg font-medium flex items-center hover:bg-primary-700 transition-colors"
        >
            <Plus size={18} className="mr-2"/>
            Add Plan
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map(plan => (
              <div key={plan.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col h-full relative overflow-hidden">
                  {plan.isPopular && <div className="absolute top-0 right-0 bg-amber-400 text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg">POPULAR</div>}
                  
                  <div className="flex justify-between items-start mb-4">
                      <div>
                          <h3 className="text-xl font-bold text-slate-800">{plan.name}</h3>
                          <div className="text-2xl font-extrabold text-primary-600 mt-1">${plan.price}<span className="text-sm text-slate-400 font-normal">/mo</span></div>
                      </div>
                      <div className="bg-slate-100 p-2 rounded-lg text-slate-500">{plan.dailyLimit} links/day</div>
                  </div>
                  
                  <div className="space-y-3 mb-8 flex-1">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Configuration</p>
                      <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Custom Domains</span>
                          {plan.allowCustomDomains ? <Check size={16} className="text-green-500"/> : <X size={16} className="text-slate-300"/>}
                      </div>
                      <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Link Live Time</span>
                          <span className="font-bold text-slate-800">{plan.linkExpirationDays ? `${plan.linkExpirationDays} days` : 'Forever'}</span>
                      </div>
                      
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-4">Features List</p>
                      <ul className="text-sm space-y-1">
                          {plan.features.map((f, i) => (
                              <li key={i} className="text-slate-600 flex items-start">
                                  <span className="mr-2 text-primary-500">•</span> {f}
                              </li>
                          ))}
                      </ul>
                  </div>

                  <div className="flex space-x-3 pt-4 border-t border-slate-50">
                      <button onClick={() => handleEdit(plan)} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 rounded-lg transition-colors flex items-center justify-center">
                          <Edit size={16} className="mr-2"/> Edit
                      </button>
                      <button onClick={() => handleDelete(plan.id)} className="px-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors">
                          <Trash2 size={16}/>
                      </button>
                  </div>
              </div>
          ))}
      </div>

      {/* Plan Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-lg text-slate-800">{editingPlan ? 'Edit Plan' : 'New Plan'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20}/></button>
            </div>
            
            <form onSubmit={handleSave} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                   <label className="block text-sm font-bold text-slate-700 mb-1.5">Plan Name</label>
                   <input type="text" required className="input-field w-full border rounded-lg p-2" value={activePlan.name} onChange={e => editingPlan ? setEditingPlan({...editingPlan, name: e.target.value}) : setNewPlanData({...newPlanData, name: e.target.value})} />
                </div>
                <div>
                   <label className="block text-sm font-bold text-slate-700 mb-1.5">Monthly Price ($)</label>
                   <input type="number" required className="input-field w-full border rounded-lg p-2" value={activePlan.price} onChange={e => editingPlan ? setEditingPlan({...editingPlan, price: Number(e.target.value)}) : setNewPlanData({...newPlanData, price: Number(e.target.value)})} />
                </div>
                <div>
                   <label className="block text-sm font-bold text-slate-700 mb-1.5">Daily Link Limit</label>
                   <input type="number" required className="input-field w-full border rounded-lg p-2" value={activePlan.dailyLimit} onChange={e => editingPlan ? setEditingPlan({...editingPlan, dailyLimit: Number(e.target.value)}) : setNewPlanData({...newPlanData, dailyLimit: Number(e.target.value)})} />
                </div>
                <div>
                   <label className="block text-sm font-bold text-slate-700 mb-1.5">Link Live Time (Days)</label>
                   <div className="flex space-x-2">
                       <input 
                         type="number" 
                         className="input-field w-full border rounded-lg p-2 disabled:bg-slate-100" 
                         value={activePlan.linkExpirationDays === null ? '' : activePlan.linkExpirationDays} 
                         disabled={activePlan.linkExpirationDays === null}
                         placeholder="Forever"
                         onChange={e => {
                             const val = Number(e.target.value);
                             editingPlan ? setEditingPlan({...editingPlan, linkExpirationDays: val}) : setNewPlanData({...newPlanData, linkExpirationDays: val});
                         }} 
                       />
                       <button 
                         type="button" 
                         onClick={() => {
                             const newVal = activePlan.linkExpirationDays === null ? 30 : null;
                             editingPlan ? setEditingPlan({...editingPlan, linkExpirationDays: newVal}) : setNewPlanData({...newPlanData, linkExpirationDays: newVal});
                         }}
                         className="text-xs bg-slate-200 px-2 rounded hover:bg-slate-300 whitespace-nowrap"
                       >
                           {activePlan.linkExpirationDays === null ? 'Set Limit' : 'Set Forever'}
                       </button>
                   </div>
                </div>
              </div>

              <div className="flex items-center space-x-6 mb-6 bg-slate-50 p-4 rounded-xl">
                  <label className="flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="mr-2 w-4 h-4" 
                        checked={activePlan.allowCustomDomains} 
                        onChange={e => editingPlan ? setEditingPlan({...editingPlan, allowCustomDomains: e.target.checked}) : setNewPlanData({...newPlanData, allowCustomDomains: e.target.checked})} 
                      />
                      <span className="text-sm font-medium text-slate-700">Allow Custom Domains</span>
                  </label>
                  <label className="flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="mr-2 w-4 h-4" 
                        checked={activePlan.isPopular || false} 
                        onChange={e => editingPlan ? setEditingPlan({...editingPlan, isPopular: e.target.checked}) : setNewPlanData({...newPlanData, isPopular: e.target.checked})} 
                      />
                      <span className="text-sm font-medium text-slate-700">Mark as Popular</span>
                  </label>
              </div>

              <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Plan Features (Displayed on Pricing Page)</label>
                  <div className="space-y-2 mb-3">
                      {activePlan.features.map((feature, idx) => (
                          <div key={idx} className="flex space-x-2">
                              <input 
                                type="text" 
                                className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm"
                                value={feature}
                                onChange={(e) => handleFeatureChange(idx, e.target.value)}
                              />
                              <button type="button" onClick={() => removeFeature(idx)} className="text-red-400 hover:text-red-600"><Trash2 size={18}/></button>
                          </div>
                      ))}
                  </div>
                  <button type="button" onClick={addFeature} className="text-sm text-primary-600 font-bold hover:underline">+ Add Feature Line</button>
              </div>

              <div className="mt-8 flex justify-end">
                 <button type="submit" className="bg-primary-600 text-white font-bold py-2 px-6 rounded-xl hover:bg-primary-700 transition-colors flex items-center">
                    <Save size={18} className="mr-2"/> Save Plan
                 </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPlans;