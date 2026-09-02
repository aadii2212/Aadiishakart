import { motion } from "framer-motion";
import { Trash, Star } from "lucide-react";
import { useProductStore } from "../stores/useProductStore";
import { useState } from "react";

const ProductsList = () => {
	const { deleteProduct, toggleFeaturedProduct, products, updateProduct } = useProductStore();
	const [editingId, setEditingId] = useState(null);
	const [editValues, setEditValues] = useState({ price: 0, quantity: 0 });

	console.log("products", products);

	return (
		<motion.div
			className='bg-gray-800 shadow-lg rounded-lg overflow-hidden max-w-4xl mx-auto'
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.8 }}
		>
			<table className=' min-w-full divide-y divide-gray-700'>
				<thead className='bg-gray-700'>
					<tr>
						<th
							scope='col'
							className='px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider'
						>
							Product
						</th>
						<th
							scope='col'
							className='px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider'
						>
							Price
						</th>
						<th
							scope='col'
							className='px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider'
						>
							Category
						</th>

						<th
							scope='col'
							className='px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider'
						>
							Quantity
						</th>

						<th
							scope='col'
							className='px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider'
						>
							Featured
						</th>
						<th
							scope='col'
							className='px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider'
						>
							Actions
						</th>
					</tr>
				</thead>

				<tbody className='bg-gray-800 divide-y divide-gray-700'>
					{products?.map((product) => (
						<tr key={product._id} className='hover:bg-gray-700'>
							<td className='px-6 py-4 whitespace-nowrap'>
								<div className='flex items-center'>
									<div className='shrink-0 h-10 w-10'>
										<img
											className='h-10 w-10 rounded-full object-cover'
											src={product.image}
											alt={product.name}
										/>
									</div>
									<div className='ml-4'>
										<div className='text-sm font-medium text-white'>{product.name}</div>
									</div>
								</div>
							</td>
							<td className='px-6 py-4 whitespace-nowrap'>
								{editingId === product._id ? (
									<input
										type='number'
										className='w-28 rounded bg-gray-700 px-2 py-1 text-sm'
										value={editValues.price}
										onChange={(e) => setEditValues((v) => ({ ...v, price: parseFloat(e.target.value) }))}
									/>
								) : (
									<div className='text-sm text-gray-300'>${product.price.toFixed(2)}</div>
								)}
							</td>
							<td className='px-6 py-4 whitespace-nowrap'>
								<div className='text-sm text-gray-300'>{product.category}</div>
							</td>
							<td className='px-6 py-4 whitespace-nowrap'>
								{editingId === product._id ? (
									<input
										type='number'
										className='w-32 rounded bg-gray-700 px-2 py-1 text-sm'
										value={editValues.quantity}
										onChange={(e) => setEditValues((v) => ({ ...v, quantity: parseInt(e.target.value || 0) }))}
									/>
								) : (
									<div className={`text-sm font-medium ${product.quantity > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
										{product.quantity > 0 ? `${product.quantity} in stock` : 'Out of Stock'}
									</div>
								)}
							</td>
							<td className='px-6 py-4 whitespace-nowrap'>
								<button
									onClick={() => toggleFeaturedProduct(product._id)}
									className={`p-1 rounded-full ${
										product.isFeatured ? "bg-yellow-400 text-gray-900" : "bg-gray-600 text-gray-300"
									} hover:bg-yellow-500 transition-colors duration-200`}
								>
									<Star className='h-5 w-5' />
								</button>
							</td>
							<td className='px-6 py-4 whitespace-nowrap text-sm font-medium flex items-center space-x-2'>
								{editingId === product._id ? (
									<>
										<button
											className='bg-emerald-600 px-3 py-1 rounded text-sm'
											onClick={async () => {
											await updateProduct(product._id, { price: editValues.price, quantity: editValues.quantity });
											setEditingId(null);
										}}>
											Save
										</button>
										<button
											className='bg-gray-700 px-3 py-1 rounded text-sm'
											onClick={() => setEditingId(null)}
										>
											Cancel
										</button>
									</>
								) : (
									<>
										<button
											onClick={() => {
											setEditingId(product._id);
											setEditValues({ price: product.price, quantity: product.quantity });
										}}
										className='text-emerald-300 hover:text-emerald-200 mr-3'>
											Edit
										</button>
										<button
											onClick={() => deleteProduct(product._id)}
											className='text-red-400 hover:text-red-300'
										>
											<Trash className='h-5 w-5' />
										</button>
									</>
								)}
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</motion.div>
	);
};
export default ProductsList;
