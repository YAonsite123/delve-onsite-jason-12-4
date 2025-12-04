const AccessModal = () => {
  // this is prompted when we detect that we do not have a valid access point for the room
  // we send the token to backend to check if access token is valid - if valid, we set cookie/localstorage and manually reload roomview

  // if access token is invalid, input is red and placeholder is "invalid token, try again"
  return (
    <div className="flex justify-center items-center w-full min-h-screen">
      <div className="flex flex-col space-y-4">
        <span className="">You do not have access to this room.</span>
        <input
          placeholder="Enter your access token here."
          type="text"
          className="p-2 border text-sm"
        />
        <span className="">... or</span>
        <button className="p-2 bg-blue-400 text-white">
          Request the owner for access
        </button>
      </div>
    </div>
  );
};

export { AccessModal };
