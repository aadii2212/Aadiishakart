import { useState, useEffect } from "react";
import { Search, X } from "lucide-react";
import { useProductStore } from "../stores/useProductStore";
import ProductCard from "./ProductCard";

const SearchBar = () => {
	const [searchQuery, setSearchQuery] = useState("");
	const [searchResults, setSearchResults] = useState([]);
	const [showResults, setShowResults] = useState(false);
	const { products, fetchAllProducts } = useProductStore();

	useEffect(() => {
		fetchAllProducts();
	}, [fetchAllProducts]);

	useEffect(() => {
		if (searchQuery.trim() === "") {
			setSearchResults([]);
			setShowResults(false);
			return;
		}

		const query = searchQuery.toLowerCase();
		const results = products.filter(
			(product) =>
				product.name.toLowerCase().includes(query) ||
				product.description.toLowerCase().includes(query) ||
				product.category.toLowerCase().includes(query)
		);

		setSearchResults(results);
		setShowResults(true);
	}, [searchQuery, products]);

	const clearSearch = () => {
		setSearchQuery("");
		setSearchResults([]);
		setShowResults(false);
	};

	return (
		<div className='relative w-full max-w-2xl mx-auto px-4 my-8'>
			{/* Search Input */}
			<div className='relative'>
				<div className='relative flex items-center'>
					<Search className='absolute left-4 text-emerald-400' size={20} />
					<input
						type='text'
						placeholder='Search by product name, description, or category...'
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						onFocus={() => searchQuery && setShowResults(true)}
						className='w-full pl-12 pr-12 py-3 rounded-lg border border-emerald-500 bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition'
					/>
					{searchQuery && (
						<button
							onClick={clearSearch}
							className='absolute right-4 text-gray-400 hover:text-gray-200 transition'
							aria-label='Clear search'
						>
							<X size={20} />
						</button>
					)}
				</div>
			</div>

			{/* Search Results Dropdown */}
			{showResults && (
				<div className='absolute top-full left-0 right-0 mt-2 bg-gray-800 border border-emerald-500 rounded-lg shadow-2xl max-h-96 overflow-y-auto z-40 mx-4'>
					{searchResults.length > 0 ? (
						<div className='p-4'>
							<p className='text-sm text-gray-400 mb-4'>
								Found {searchResults.length} result{searchResults.length !== 1 ? "s" : ""}
							</p>
							<div className='space-y-3'>
								{searchResults.map((product) => (
									<div
										key={product._id}
										className='flex items-center gap-4 p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition cursor-pointer'
										onClick={() => setSearchQuery("")}
									>
										<img
											src={product.image}
											alt={product.name}
											className='w-12 h-12 rounded-md object-cover'
										/>
										<div className='flex-1 min-w-0'>
											<p className='font-semibold text-white truncate'>{product.name}</p>
											<p className='text-sm text-gray-300 truncate'>{product.description}</p>
											<div className='flex items-center gap-2 mt-1'>
												<span className='text-emerald-400 font-bold'>${product.price}</span>
												<span className='text-xs bg-gray-600 text-gray-300 px-2 py-1 rounded'>
													{product.category}
												</span>
											</div>
										</div>
										<div className='shrink-0'>
											{product.quantity > 0 ? (
												<span className='text-xs bg-emerald-600 text-white px-2 py-1 rounded'>
													In Stock
												</span>
											) : (
												<span className='text-xs bg-red-600 text-white px-2 py-1 rounded'>
													Out of Stock
												</span>
											)}
										</div>
									</div>
								))}
							</div>
						</div>
					) : (
						<div className='p-6 text-center'>
							<p className='text-gray-400'>No products found matching "{searchQuery}"</p>
						</div>
					)}
				</div>
			)}

			{/* Full Results Grid */}
			{!showResults && searchResults.length > 0 && (
				<div className='mt-8'>
					<h2 className='text-2xl font-bold text-emerald-400 mb-6'>Search Results</h2>
					<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'>
						{searchResults.map((product) => (
							<ProductCard key={product._id} product={product} />
						))}
					</div>
				</div>
			)}
		</div>
	);
};

export default SearchBar;
