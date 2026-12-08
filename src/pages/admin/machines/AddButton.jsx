const AddButton = ({ onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg bg-orange px-5 py-2.5 font-[Barlow] text-sm font-bold text-white shadow-md shadow-orange/20 transition-all duration-200 hover:brightness-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
    >
      + Add
    </button>
  );
};

export default AddButton;
