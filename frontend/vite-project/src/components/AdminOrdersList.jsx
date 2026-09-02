import { useEffect, useState } from "react";
import axios from "../lib/axios";
import { Loader2 } from "lucide-react";

const AdminOrdersList = () => {
	const [orders, setOrders] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [savingId, setSavingId] = useState(null);
	const statuses = ["pending", "paid", "processing", "shipped", "delivered", "cancelled"];

	useEffect(() => {
		const fetchOrders = async () => {
			try {
				const res = await axios.get("/orders");
				setOrders(res.data.orders || []);
			} catch (error) {
				console.error("Failed to load orders", error);
				setError(error.response?.data?.message || "Unable to load orders");
			} finally {
				setLoading(false);
			}
		};

		fetchOrders();
	}, []);

	if (loading) {
		return (
			<div className='rounded-xl border border-gray-700 bg-gray-900 p-6 text-center'>
				<Loader2 className='mx-auto mb-4 h-10 w-10 animate-spin text-emerald-400' />
				<p className='text-gray-300'>Loading orders...</p>
			</div>
		);
	}

	if (error) {
		return (
			<div className='rounded-xl border border-red-700 bg-gray-900 p-6'>
				<p className='text-red-300'>Error: {error}</p>
			</div>
		);
	}

	return (
		<div className='rounded-xl border border-gray-700 bg-gray-900 p-6'>
			<h2 className='text-2xl font-semibold text-emerald-400 mb-4'>All Orders</h2>
			{orders.length === 0 ? (
				<p className='text-gray-400'>No orders found yet.</p>
			) : (
				<div className='overflow-x-auto'>
					<table className='w-full min-w-max divide-y divide-gray-700'>
						<thead>
							<tr className='text-left text-sm uppercase tracking-wide text-gray-400'>
								<th className='py-3 pr-4'>Order ID</th>
								<th className='py-3 pr-4'>Customer</th>
								<th className='py-3 pr-4'>Items</th>
								<th className='py-3 pr-4'>Amount</th>
								<th className='py-3 pr-4'>Payment</th>
								<th className='py-3 pr-4'>Status</th>
								<th className='py-3 pr-4'>Date</th>
							</tr>
						</thead>
						<tbody className='divide-y divide-gray-700'>
							{orders.map((order) => (
								<tr key={order._id} className='text-sm text-gray-200'>
									<td className='py-4 pr-4 font-medium text-emerald-300'>#{order._id.slice(-6)}</td>
									<td className='py-4 pr-4'>
										<div>{order.user?.name || "Unknown"}</div>
										<div className='text-xs text-gray-400'>{order.user?.email || ""}</div>
									</td>
									<td className='py-4 pr-4'>{order.products.length}</td>
									<td className='py-4 pr-4 text-emerald-300'>${order.totalAmount.toFixed(2)}</td>
									<td className='py-4 pr-4 uppercase'>{order.paymentType}</td>
									<td className='py-4 pr-4 text-emerald-200'>
										<select
											value={order.status}
											onChange={(e) => {
												const newStatus = e.target.value;
												setOrders((prev) => prev.map((o) => (o._id === order._id ? { ...o, status: newStatus } : o)));
											}}
											className='rounded bg-gray-800 border border-gray-700 px-2 py-1 text-sm'
										>
											{statuses.map((s) => (
												<option key={s} value={s} className='bg-gray-900'>
													{s}
												</option>
											))}
										</select>
										<button
											onClick={async () => {
												setSavingId(order._id);
												try {
													await axios.patch(`/orders/${order._id}`, { status: order.status });
												} catch (err) {
													console.error("Failed to update status", err);
												}
												setSavingId(null);
											}}
											className='ml-2 text-sm bg-emerald-600 px-2 py-1 rounded'
										>
											{savingId === order._id ? "Saving..." : "Save"}
										</button>
									</td>
									<td className='py-4 pr-4'>{new Date(order.createdAt).toLocaleDateString()}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</div>
	);
};

export default AdminOrdersList;
