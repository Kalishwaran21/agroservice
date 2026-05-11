import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Truck, Package, MapPin, CheckCircle, Users, X, Plus,
    LayoutDashboard, UserPlus, Phone, Mail, Car, CreditCard,
    Calendar, Key, Trash2, ArrowRight, Clock, Navigation
} from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';

// ─────────────────────────────────────────────
//  FULL MULTI-DISTRICT DELIVERY FLOW
//
//  Farmer (District A)
//    └─ Marks order "Ready"  → logisticsStatus: ReadyForPickup
//
//  Source Hub Head (District A)
//    ├─ Assigns pickup partner
//    └─ Delivery Partner enters OTP → logisticsStatus: AtSourceHub
//    └─ Head Admin ships to dest   → logisticsStatus: InTransit
//
//  Destination Hub Head (District B)
//    ├─ Receives at hub            → logisticsStatus: AtDestHub
//    ├─ Assigns delivery partner
//    └─ Head Admin marks Out       → logisticsStatus: OutForDelivery
//
//  Delivery Partner (District B)
//    └─ Gets buyer OTP → confirms  → logisticsStatus: Delivered
// ─────────────────────────────────────────────

const FLOW_STEPS = [
    { status: 'Pending',         label: 'Order Placed',           color: 'bg-gray-400' },
    { status: 'ReadyForPickup',  label: 'Ready for Pickup',       color: 'bg-yellow-400' },
    { status: 'AtSourceHub',     label: 'At Source Hub',          color: 'bg-blue-400' },
    { status: 'InTransit',       label: 'In Transit',             color: 'bg-purple-400' },
    { status: 'AtDestHub',       label: 'At Destination Hub',     color: 'bg-indigo-400' },
    { status: 'OutForDelivery',  label: 'Out for Delivery',       color: 'bg-orange-400' },
    { status: 'Delivered',       label: 'Delivered',              color: 'bg-green-400' },
];

const getStatusColor = (status) => {
    switch (status) {
        case 'ReadyForPickup':  return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        case 'AtSourceHub':     return 'bg-blue-100 text-blue-800 border-blue-200';
        case 'InTransit':       return 'bg-purple-100 text-purple-800 border-purple-200';
        case 'AtDestHub':       return 'bg-indigo-100 text-indigo-800 border-indigo-200';
        case 'OutForDelivery':  return 'bg-orange-100 text-orange-800 border-orange-200';
        case 'Delivered':       return 'bg-green-100 text-green-800 border-green-200';
        default:                return 'bg-gray-100 text-gray-800 border-gray-200';
    }
};

const getPartnerStatusColor = (status) => {
    switch (status) {
        case 'Active':   return 'bg-green-100 text-green-800';
        case 'Inactive': return 'bg-red-100 text-red-800';
        case 'On Leave': return 'bg-yellow-100 text-yellow-800';
        default:         return 'bg-gray-100 text-gray-800';
    }
};

const HeadDeliveryDashboard = () => {
    const [orders, setOrders] = useState([]);
    const [partners, setPartners] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchParams] = useSearchParams();
    const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'dashboard');
    const [otpInputs, setOtpInputs] = useState({});
    const [showHireModal, setShowHireModal] = useState(false);
    const [partnerForm, setPartnerForm] = useState({
        name: '', email: '', phone: '', vehicleType: 'Bike', vehicleNumber: '', licenseNumber: ''
    });

    const userInfo = JSON.parse(sessionStorage.getItem('userInfo'));
    const district = (userInfo?.district || userInfo?.address || '').trim();
    const isHead   = userInfo?.role === 'delivery-head' || userInfo?.role === 'admin';
    const isWorker = userInfo?.role === 'delivery';

    // ── fetch helpers ────────────────────────────────────────────
    const fetchAll = async () => {
        try {
            const [aRes, pRes] = await Promise.all([
                API.get('/orders/delivery/assignments').catch(() => ({ data: [] })),
                API.get('/delivery-partners').catch(() => ({ data: [] })),
            ]);
            setOrders(Array.isArray(aRes.data) ? aRes.data : []);
            setPartners(Array.isArray(pRes.data) ? pRes.data : []);
        } catch (e) {
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const fetchOrders = async () => {
        try {
            const { data } = await API.get('/orders/delivery/assignments');
            setOrders(Array.isArray(data) ? data : []);
        } catch (e) { console.error(e); }
    };

    const fetchPartners = async () => {
        try {
            const { data } = await API.get('/delivery-partners');
            setPartners(Array.isArray(data) ? data : []);
        } catch (e) { console.error(e); }
    };

    useEffect(() => { if (userInfo) fetchAll(); }, []);

    useEffect(() => {
        if (!isHead && (activeTab === 'dashboard' || activeTab === 'partners')) {
            setActiveTab('pickup');
        }
    }, [isHead, activeTab]);

    // ── action handler ───────────────────────────────────────────
    const handleAction = async (id, action, body = {}) => {
        try {
            await API.put(`/orders/${id}/${action}`, body);
            const msgs = {
                assign:  'Partner assigned!',
                pickup:  'Pickup confirmed! Order is now at source hub.',
                ship:    'Order shipped to destination hub!',
                receive: 'Order received at destination hub!',
                out:     'Out for Delivery — buyer has been notified with OTP.',
                deliver: 'Delivery confirmed! Order complete.',
            };
            toast.success(msgs[action] || `${action} successful!`);
            fetchOrders();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Action failed');
        }
    };

    // ── tab definitions ──────────────────────────────────────────
    const tabs = [
        ...(isHead   ? [{ id: 'dashboard', label: 'Dashboard',        icon: LayoutDashboard }] : []),
        { id: 'pickup',   label: 'Pickup / Source Hub', icon: Package  },
        { id: 'delivery', label: 'Delivery / Dest Hub', icon: Truck    },
        ...(isHead   ? [{ id: 'partners',  label: 'Delivery Partners', icon: Users           }] : []),
    ];

    // ── filter orders per tab ────────────────────────────────────
    const filteredOrders = () => {
        if (!orders || orders.length === 0) return [];
        let list = orders;

        // Workers only see orders assigned to them
        if (isWorker) {
            list = orders.filter(o => {
                const dpId = o.deliveryPerson?._id || o.deliveryPerson;
                return dpId && dpId.toString() === userInfo?._id?.toString();
            });
        }

        switch (activeTab) {
            case 'pickup':
                // Source hub sees: ReadyForPickup (need to assign + partner picks up)
                //                  AtSourceHub (ready to ship to dest)
                // InTransit is shown on dest hub side
                return list.filter(o => ['ReadyForPickup', 'AtSourceHub'].includes(o.logisticsStatus));
            case 'delivery':
                // Dest hub sees: InTransit (need to click receive)
                //                AtDestHub (assign partner + mark out)
                //                OutForDelivery (partner delivers, enters OTP)
                return list.filter(o => ['InTransit', 'AtDestHub', 'OutForDelivery'].includes(o.logisticsStatus));
            default:
                return list;
        }
    };

    const activePartners = partners.filter(p => p.status === 'Active');
    const sourceOrders   = orders.filter(o => ['ReadyForPickup', 'AtSourceHub'].includes(o.logisticsStatus));
    const destOrders     = orders.filter(o => ['InTransit', 'AtDestHub', 'OutForDelivery'].includes(o.logisticsStatus));

    // ── hire partner ─────────────────────────────────────────────
    const handleHirePartner = async (e) => {
        e.preventDefault();
        try {
            await API.post('/delivery-partners', partnerForm);
            toast.success('Delivery partner hired!');
            setShowHireModal(false);
            setPartnerForm({ name: '', email: '', phone: '', vehicleType: 'Bike', vehicleNumber: '', licenseNumber: '' });
            fetchPartners();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to hire partner');
        }
    };

    const handleUpdatePartnerStatus = async (id, status) => {
        try {
            await API.put(`/delivery-partners/${id}`, { status });
            toast.success('Partner status updated!');
            fetchPartners();
        } catch (e) {
            toast.error(e.response?.data?.message || 'Failed');
        }
    };

    const handleDeletePartner = async (id) => {
        if (!window.confirm('Delete this partner and their login access?')) return;
        try {
            await API.delete(`/delivery-partners/${id}`);
            toast.success('Partner deleted');
            fetchPartners();
        } catch (e) {
            toast.error(e.response?.data?.message || 'Failed');
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center h-screen text-xl font-semibold text-green-600">
            Loading Dashboard...
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 pt-20 pb-10 px-4 sm:px-6 lg:px-8 font-sans">
            <Toaster position="top-right" />
            <div className="max-w-7xl mx-auto">

                {/* ── Header ── */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            {isHead ? 'Head Delivery Dashboard' : 'Delivery Partner Dashboard'}
                        </h1>
                        <p className="text-gray-500 mt-1 flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            District: <span className="font-semibold text-green-600">{district}</span>
                        </p>
                    </div>
                    {isHead && (
                        <div className="flex gap-3">
                            <div className="bg-white px-5 py-3 rounded-xl shadow-sm text-center">
                                <p className="text-xs text-gray-400">Source Orders</p>
                                <p className="text-2xl font-bold text-blue-600">{sourceOrders.length}</p>
                            </div>
                            <div className="bg-white px-5 py-3 rounded-xl shadow-sm text-center">
                                <p className="text-xs text-gray-400">Dest Orders</p>
                                <p className="text-2xl font-bold text-orange-600">{destOrders.length}</p>
                            </div>
                            <div className="bg-white px-5 py-3 rounded-xl shadow-sm text-center">
                                <p className="text-xs text-gray-400">Partners</p>
                                <p className="text-2xl font-bold text-green-600">{activePartners.length}</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Flow Diagram ── */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 overflow-x-auto">
                    <p className="text-xs font-semibold text-gray-400 uppercase mb-3">Delivery Flow</p>
                    <div className="flex items-center gap-1 min-w-max">
                        {FLOW_STEPS.map((step, i) => (
                            <React.Fragment key={step.status}>
                                <div className={`flex flex-col items-center px-3 py-2 rounded-xl border ${
                                    orders.some(o => o.logisticsStatus === step.status)
                                        ? 'bg-green-50 border-green-300 shadow-md scale-105'
                                        : 'border-gray-100'
                                }`}>
                                    <div className={`w-3 h-3 rounded-full ${step.color} mb-1`} />
                                    <span className="text-xs font-medium text-gray-600 whitespace-nowrap">{step.label}</span>
                                    {orders.some(o => o.logisticsStatus === step.status) && (
                                        <span className="text-xs text-green-600 font-bold">
                                            {orders.filter(o => o.logisticsStatus === step.status).length} order(s)
                                        </span>
                                    )}
                                </div>
                                {i < FLOW_STEPS.length - 1 && (
                                    <ArrowRight className="w-4 h-4 text-gray-300 flex-shrink-0" />
                                )}
                            </React.Fragment>
                        ))}
                    </div>
                </div>

                {/* ── Tabs ── */}
                <div className="flex space-x-2 mb-8 border-b border-gray-200">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center pb-3 px-3 text-sm font-medium transition-colors relative ${
                                activeTab === tab.id ? 'text-green-600' : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <tab.icon className="w-4 h-4 mr-1.5" />
                            {tab.label}
                            {activeTab === tab.id && (
                                <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-green-600" />
                            )}
                        </button>
                    ))}
                </div>

                {/* ── Dashboard Tab ── */}
                {activeTab === 'dashboard' && isHead && (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                            className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-2xl shadow-lg border border-blue-200">
                            <div className="flex items-center justify-between mb-3">
                                <Package className="w-10 h-10 text-blue-600" />
                                <span className="text-3xl font-bold text-blue-700">{sourceOrders.length}</span>
                            </div>
                            <h3 className="font-semibold text-gray-800">Source Hub Orders</h3>
                            <p className="text-sm text-gray-500 mt-1">Pickups &amp; hub shipping from {district}</p>
                        </motion.div>

                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                            className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-2xl shadow-lg border border-orange-200">
                            <div className="flex items-center justify-between mb-3">
                                <Truck className="w-10 h-10 text-orange-600" />
                                <span className="text-3xl font-bold text-orange-700">{destOrders.length}</span>
                            </div>
                            <h3 className="font-semibold text-gray-800">Destination Hub Orders</h3>
                            <p className="text-sm text-gray-500 mt-1">In-transit &amp; final delivery to {district}</p>
                        </motion.div>

                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                            className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-2xl shadow-lg border border-green-200">
                            <div className="flex items-center justify-between mb-3">
                                <Users className="w-10 h-10 text-green-600" />
                                <span className="text-3xl font-bold text-green-700">{activePartners.length}</span>
                            </div>
                            <h3 className="font-semibold text-gray-800">Active Partners</h3>
                            <p className="text-sm text-gray-500 mt-1">Ready for assignment in {district}</p>
                        </motion.div>
                    </div>
                )}

                {/* ── Pickup / Source Hub Tab ── */}
                {/* ── Delivery / Dest Hub Tab ── */}
                {(activeTab === 'pickup' || activeTab === 'delivery') && (
                    <div>
                        {/* Context banner */}
                        <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-medium border flex items-center gap-2 ${
                            activeTab === 'pickup'
                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                : 'bg-orange-50 text-orange-700 border-orange-200'
                        }`}>
                            {activeTab === 'pickup' ? (
                                <><Package className="w-4 h-4" />
                                <strong>Source Hub ({district})</strong>: Assign pickup partner → Partner collects OTP from farmer &amp; confirms pickup → Ship to destination hub</>
                            ) : (
                                <><Truck className="w-4 h-4" />
                                <strong>Destination Hub ({district})</strong>: Receive in-transit orders → Assign delivery partner → Mark out → Delivery partner collects buyer OTP</>
                            )}
                        </div>

                        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                            <AnimatePresence>
                                {filteredOrders().length === 0 ? (
                                    <div className="col-span-full py-12 text-center text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200">
                                        <Package className="w-10 h-10 mx-auto mb-2 opacity-30" />
                                        <p>No orders in this section.</p>
                                    </div>
                                ) : (
                                    filteredOrders().map((order) => (
                                        <OrderCard
                                            key={order._id}
                                            order={order}
                                            isHead={isHead}
                                            isWorker={isWorker}
                                            userInfo={userInfo}
                                            activePartners={activePartners}
                                            otpInputs={otpInputs}
                                            setOtpInputs={setOtpInputs}
                                            onAction={handleAction}
                                        />
                                    ))
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                )}

                {/* ── Partners Tab ── */}
                {activeTab === 'partners' && isHead && (
                    <div>
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-800">Delivery Partners</h2>
                            <button
                                onClick={() => setShowHireModal(true)}
                                className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg font-medium flex items-center gap-2 shadow-md transition"
                            >
                                <UserPlus className="w-4 h-4" /> Hire Partner
                            </button>
                        </div>

                        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                            {partners.length === 0 ? (
                                <div className="col-span-full py-12 text-center text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200">
                                    <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
                                    <p>No delivery partners yet.</p>
                                </div>
                            ) : partners.map((partner) => (
                                <motion.div key={partner._id}
                                    initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
                                    className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 hover:shadow-lg transition">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-11 h-11 bg-green-100 rounded-full flex items-center justify-center">
                                                <Users className="w-5 h-5 text-green-600" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-gray-800">{partner.name}</h3>
                                                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${getPartnerStatusColor(partner.status)}`}>
                                                    {partner.status}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-1 text-sm text-gray-600 mb-4">
                                        <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-gray-400" />{partner.email}</div>
                                        <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-gray-400" />{partner.phone}</div>
                                        <div className="flex items-center gap-2"><Car className="w-3.5 h-3.5 text-gray-400" />{partner.vehicleType} · {partner.vehicleNumber}</div>
                                        <div className="flex items-center gap-2"><CreditCard className="w-3.5 h-3.5 text-gray-400" />License: {partner.licenseNumber}</div>
                                        <div className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5 text-gray-400" />Joined: {new Date(partner.joiningDate).toLocaleDateString()}</div>
                                        {partner.passwordPin && (
                                            <div className="flex items-center gap-2 text-blue-700 bg-blue-50 px-2 py-1 rounded-lg mt-1">
                                                <Key className="w-3.5 h-3.5" />Login Pin: <strong>{partner.passwordPin}</strong>
                                            </div>
                                        )}
                                    </div>
                                    <div className="text-xs text-gray-500 mb-3">
                                        <span>Active deliveries: <strong>{partner.currentDeliveries}</strong></span>
                                        <span className="ml-3">Total: <strong>{partner.totalDeliveries}</strong></span>
                                    </div>
                                    <div className="flex gap-2">
                                        {partner.status !== 'Active' && (
                                            <button onClick={() => handleUpdatePartnerStatus(partner._id, 'Active')}
                                                className="flex-1 bg-green-600 hover:bg-green-700 text-white py-1.5 rounded-lg text-xs font-semibold transition">
                                                Activate
                                            </button>
                                        )}
                                        {partner.status !== 'Inactive' && (
                                            <button onClick={() => handleUpdatePartnerStatus(partner._id, 'Inactive')}
                                                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-1.5 rounded-lg text-xs font-semibold transition">
                                                Deactivate
                                            </button>
                                        )}
                                        <button onClick={() => handleDeletePartner(partner._id)}
                                            className="bg-gray-100 hover:bg-red-50 text-red-500 p-1.5 rounded-lg border border-gray-200 transition"
                                            title="Delete partner">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* ── Hire Modal ── */}
            <AnimatePresence>
                {showHireModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                        onClick={() => setShowHireModal(false)}>
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-7"
                            onClick={e => e.stopPropagation()}>
                            <div className="flex justify-between items-center mb-5">
                                <h2 className="text-xl font-bold text-gray-800">Hire Delivery Partner</h2>
                                <button onClick={() => setShowHireModal(false)} className="text-gray-400 hover:text-gray-600">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <form onSubmit={handleHirePartner} className="space-y-3">
                                {[
                                    { label: 'Full Name',      key: 'name',          type: 'text',  ph: 'Partner name' },
                                    { label: 'Email',          key: 'email',         type: 'email', ph: 'partner@example.com' },
                                    { label: 'Phone Number',   key: 'phone',         type: 'tel',   ph: '10-digit number' },
                                    { label: 'Vehicle Number', key: 'vehicleNumber', type: 'text',  ph: 'TN01AB1234' },
                                    { label: 'License Number', key: 'licenseNumber', type: 'text',  ph: 'DL number' },
                                ].map(f => (
                                    <div key={f.key}>
                                        <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
                                        <input type={f.type} required value={partnerForm[f.key]}
                                            onChange={e => setPartnerForm({ ...partnerForm, [f.key]: e.target.value })}
                                            placeholder={f.ph}
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 outline-none" />
                                    </div>
                                ))}
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Vehicle Type</label>
                                    <select value={partnerForm.vehicleType}
                                        onChange={e => setPartnerForm({ ...partnerForm, vehicleType: e.target.value })}
                                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 outline-none">
                                        {['Bike', 'Van', 'Truck', 'Auto'].map(v => <option key={v}>{v}</option>)}
                                    </select>
                                </div>
                                <div className="flex gap-3 pt-3">
                                    <button type="button" onClick={() => setShowHireModal(false)}
                                        className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-lg font-medium text-sm transition">
                                        Cancel
                                    </button>
                                    <button type="submit"
                                        className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-medium text-sm transition">
                                        Hire Partner
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

// ─────────────────────────────────────────────
//  ORDER CARD  — shows the right actions for each logistics status
// ─────────────────────────────────────────────
const OrderCard = ({ order, isHead, isWorker, userInfo, activePartners, otpInputs, setOtpInputs, onAction }) => {
    const status = order.logisticsStatus;
    const dpId   = order.deliveryPerson?._id || order.deliveryPerson;
    const assignedToMe = dpId && dpId.toString() === userInfo?._id?.toString();

    const otp = otpInputs[order._id] || '';
    const setOtp = (v) => setOtpInputs(prev => ({ ...prev, [order._id]: v }));

    return (
        <motion.div layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow">
            <div className="p-5">
                {/* top row */}
                <div className="flex justify-between items-start mb-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusColor(status)}`}>
                        {status.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                    <span className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</span>
                </div>

                <h3 className="text-base font-bold text-gray-800 mb-3">
                    Order #{order._id.substring(order._id.length - 8).toUpperCase()}
                </h3>

                {/* route */}
                <div className="flex items-center gap-2 text-sm bg-gray-50 rounded-xl px-3 py-2 mb-3">
                    <div className="text-center">
                        <p className="text-xs text-gray-400">From</p>
                        <p className="font-semibold text-gray-700">{order.sourceHub || '—'}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <div className="text-center">
                        <p className="text-xs text-gray-400">To</p>
                        <p className="font-semibold text-gray-700">{order.destHub || '—'}</p>
                    </div>
                </div>

                {/* buyer info */}
                <div className="text-xs text-gray-500 mb-1">
                    <span className="font-medium text-gray-600">Buyer: </span>{order.buyer?.name || '—'}
                </div>
                <div className="text-xs text-gray-500 mb-3">
                    <span className="font-medium text-gray-600">Address: </span>
                    {order.shippingAddress?.address}, {order.shippingAddress?.city}
                </div>

                {/* assigned partner */}
                {order.deliveryPerson && (
                    <div className="text-xs text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg mb-3">
                        Assigned: {order.deliveryPerson?.name || 'Partner'}
                    </div>
                )}

                {/* ─── ACTIONS PER STATUS ─────────────────── */}
                <div className="border-t border-gray-100 pt-3 space-y-3">

                    {/* STATUS: ReadyForPickup ─ Source Hub */}
                    {status === 'ReadyForPickup' && (
                        <>
                            {isHead && (
                                <div className="space-y-3">
                                    {/* Head admin: assign partner only — NO OTP shown/entered here */}
                                    {activePartners.length > 0 ? (
                                        <div>
                                            <p className="text-xs text-gray-500 font-medium mb-1">Assign Pickup Partner</p>
                                            <select
                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 outline-none"
                                                onChange={e => e.target.value && onAction(order._id, 'assign', { partnerId: e.target.value })}
                                                value={dpId || ''}
                                            >
                                                <option value="">— Select a delivery partner —</option>
                                                {activePartners.map(p => (
                                                    <option key={p._id} value={p.userId}>{p.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                    ) : (
                                        <p className="text-xs text-red-500">No active partners available. Hire one in the Partners tab.</p>
                                    )}
                                    <div className="bg-blue-50 border border-blue-200 rounded-xl px-3 py-2 text-xs text-blue-700 flex items-start gap-2">
                                        <span className="text-base leading-none">ℹ️</span>
                                        <span>The assigned delivery partner will go to the farmer, collect the OTP, and confirm the pickup on their app. The order will then appear here as <strong>At Source Hub</strong>.</span>
                                    </div>
                                </div>
                            )}
                            {isWorker && assignedToMe && (
                                <div>
                                    <p className="text-xs text-gray-600 font-medium mb-1">Enter Farmer OTP to confirm pickup</p>
                                    <div className="flex gap-2">
                                        <input type="text" placeholder="6-digit OTP" value={otp} onChange={e => setOtp(e.target.value)}
                                            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 outline-none" />
                                        <button onClick={() => onAction(order._id, 'pickup', { otp })}
                                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
                                            Confirm
                                        </button>
                                    </div>
                                </div>
                            )}
                            {isWorker && !assignedToMe && (
                                <p className="text-xs text-gray-400">Not assigned to you.</p>
                            )}
                        </>
                    )}

                    {/* STATUS: AtSourceHub ─ Head must ship to dest */}
                    {status === 'AtSourceHub' && (
                        <>
                            {isHead && (
                                <div className="bg-green-50 border border-green-300 rounded-xl p-3">
                                    <p className="text-xs text-green-700 font-bold mb-2">
                                        ✅ Pickup confirmed! Next step → Ship to Destination Hub
                                    </p>
                                    <AtSourceHubShipPanel order={order} onAction={onAction} />
                                </div>
                            )}
                            {isWorker && (
                                <p className="text-xs text-blue-600 font-medium">Package is at source hub. Waiting for head admin to ship.</p>
                            )}
                        </>
                    )}

                    {/* STATUS: InTransit ─ Dest hub receives */}
                    {status === 'InTransit' && (
                        <>
                            {isHead && (
                                <div>
                                    <p className="text-xs text-purple-700 font-semibold mb-2">📦 Order in transit from {order.sourceHub}.</p>
                                    <button onClick={() => onAction(order._id, 'receive')}
                                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl text-sm font-semibold transition flex items-center justify-center gap-2">
                                        <CheckCircle className="w-4 h-4" /> Mark Received at {order.destHub} Hub
                                    </button>
                                </div>
                            )}
                            {isWorker && (
                                <p className="text-xs text-purple-600 font-medium">Order is in transit between hubs.</p>
                            )}
                        </>
                    )}

                    {/* STATUS: AtDestHub ─ Assign partner + mark out */}
                    {status === 'AtDestHub' && (
                        <>
                            {isHead && (
                                <div className="space-y-3">
                                    <p className="text-xs text-indigo-700 font-semibold">✓ At destination hub. Assign partner & send out for delivery.</p>
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1 font-medium">Assign Delivery Partner</p>
                                        <select
                                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 outline-none"
                                            onChange={e => e.target.value && onAction(order._id, 'assign', { partnerId: e.target.value })}
                                            value={dpId || ''}
                                        >
                                            <option value="" disabled>Select partner</option>
                                            {activePartners.map(p => (
                                                <option key={p._id} value={p.userId}>{p.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <button onClick={() => onAction(order._id, 'out')}
                                        className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2.5 rounded-xl text-sm font-semibold transition flex items-center justify-center gap-2">
                                        <Navigation className="w-4 h-4" /> Mark Out for Delivery
                                    </button>
                                    <p className="text-xs text-gray-400">Buyer will be emailed a delivery OTP automatically.</p>
                                </div>
                            )}
                            {isWorker && (
                                <p className="text-xs text-orange-600 font-medium">Package at destination hub. Waiting for head admin to dispatch.</p>
                            )}
                        </>
                    )}

                    {/* STATUS: OutForDelivery ─ Only delivery partner enters buyer OTP */}
                    {status === 'OutForDelivery' && (
                        <>
                            {isHead && (
                                <div className="bg-orange-50 border border-orange-200 rounded-xl px-3 py-2 text-xs text-orange-700 flex items-start gap-2">
                                    <Clock className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                    <span>
                                        Order is out for delivery. The buyer received an OTP via email.
                                        The <strong>assigned delivery partner</strong> will collect the OTP from the buyer and confirm delivery on their app.
                                    </span>
                                </div>
                            )}
                            {isWorker && assignedToMe && (
                                <div>
                                    <p className="text-xs text-gray-600 font-medium mb-1">Enter Buyer OTP to complete delivery</p>
                                    <div className="flex gap-2">
                                        <input type="text" placeholder="6-digit OTP from buyer" value={otp} onChange={e => setOtp(e.target.value)}
                                            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 outline-none" />
                                        <button onClick={() => onAction(order._id, 'deliver', { otp })}
                                            disabled={!otp}
                                            className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
                                            Deliver
                                        </button>
                                    </div>
                                </div>
                            )}
                            {isWorker && !assignedToMe && (
                                <p className="text-xs text-gray-400">Not assigned to you.</p>
                            )}
                        </>
                    )}

                </div>
            </div>
        </motion.div>
    );
};

// ─────────────────────────────────────────────
//  SHIP PANEL — lets source hub admin confirm/override destination district
// ─────────────────────────────────────────────
const AtSourceHubShipPanel = ({ order, onAction }) => {
    const [destDistrict, setDestDistrict] = React.useState(order.destHub || '');
    const sameDistrict = (order.sourceHub || '').trim().toLowerCase() === (order.destHub || '').trim().toLowerCase();

    return (
        <div className="space-y-2">
            <p className="text-xs text-green-700 font-semibold">✓ Picked up from farmer. Ship to destination hub.</p>

            {/* Show route and allow override */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 space-y-2">
                <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-blue-700">{order.sourceHub}</span>
                    <ArrowRight className="w-3 h-3 text-blue-400 flex-shrink-0" />
                    <span className="font-semibold text-orange-700">{destDistrict || '?'}</span>
                </div>

                <div>
                    <label className="block text-xs text-gray-500 mb-1">
                        Destination District Hub
                        {sameDistrict && (
                            <span className="ml-2 text-green-600 font-medium">(same district — no transit needed)</span>
                        )}
                    </label>
                    <input
                        type="text"
                        value={destDistrict}
                        onChange={e => setDestDistrict(e.target.value)}
                        placeholder="e.g. Madurai, Chennai, Coimbatore"
                        className="w-full border border-blue-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    <p className="text-xs text-gray-400 mt-1">
                        This must match the destination hub admin's district exactly (case-insensitive).
                    </p>
                </div>
            </div>

            <button
                onClick={() => onAction(order._id, 'ship', destDistrict ? { destHub: destDistrict } : {})}
                disabled={!destDistrict.trim()}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-2.5 rounded-xl text-sm font-semibold transition flex items-center justify-center gap-2"
            >
                <Truck className="w-4 h-4" />
                Ship to {destDistrict || '?'} Hub
            </button>
        </div>
    );
};

export default HeadDeliveryDashboard;
