import SearchBar from "../components/SearchBar";

const SearchPage = () => {
	return (
		<div className='min-h-screen relative overflow-hidden bg-gray-900'>
			<div className='absolute inset-0 overflow-hidden'>
				<div className='absolute inset-0'>
					<div className='absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.3)_0%,rgba(10,80,60,0.2)_45%,rgba(0,0,0,0.1)_100%)]' />
				</div>
			</div>

			<div className='relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 pt-32'>
				<div className='text-center mb-12'>
					<h1 className='text-5xl sm:text-6xl font-bold text-emerald-400 mb-4'>
						Find Your Perfect Product
					</h1>
					<p className='text-xl text-gray-300'>
						Search by product name, description, or category
					</p>
				</div>

				<SearchBar />
			</div>
		</div>
	);
};

export default SearchPage;
