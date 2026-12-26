import { useState } from 'react';
import PageHeading from '../../components/common/PageHeading'
import StatCard from '../../components/common/StatCard'
import { CalendarCheck, MapPin, Clock } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
export default function Page() {
  const { user, updateUser } = useAuth()
  //customer information
  // const name ="Atharv Deshpande"

  const [name, setName] =  useState(user?.name || "Customer name");
  const[tempname, setTempName] = useState(user?.name || "Customer name");
  const [isEditing, setIsEditing] = useState(false);

  // const email  ="atharv@gmail.com"
  
  const [email, setEmail] = useState("customer1234@gmail.com");
  const [tempEmail, setTempEmail] = useState(email);
  const [mobileNo, setMobileNo] = useState("9757431202");
  const [tempMobile, setTempMobile] = useState(mobileNo);
  const [address, setAddress] = useState("Pune, Maharashtra");
  const [tempAddress, setTempAddress] = useState(address);
  

  const stats = ['Total bookings', 
    'Upcoming trips', 
    'Pending requests']

  const icons = [CalendarCheck, MapPin, Clock]


  return (<div><PageHeading 
  title="My Profile"
   description="View and update your account information." 
  />

  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
    {stats.map((label, index) => 
    <StatCard 
    key={label}
     label={label} 
     value="0" 
     helper="Connect backend API to load data"
     icon={icons[index % icons.length]} />
     )}
     </div>




<div className="panel mt-6 p-6">
  <h2 className="text-xl font-semibold text-slate-900">
    Profile Information
  </h2>

  <div className="grid gap-5 mt-5 sm:grid-cols-2">

    {/* Customer Name */}
    <div>
      <p className="text-sm text-slate-500 mb-2">
        Customer Name
      </p>

      {isEditing ? (
        <input
          type="text"
          value={tempname}
          onChange={(e) => setTempName(e.target.value)}
          className="border rounded-lg px-3 py-2 w-full"
        />
      ) : (
        <p className="font-medium">{name}</p>
      )}
    </div>

    {/* Email */}
    <div>
      <p className="text-sm text-slate-500 mb-2">Email</p>

      {isEditing ? (
        <input
          type="email"
          value={tempEmail}
          onChange={(e) => setTempEmail(e.target.value)}
          className="border rounded-lg px-3 py-2 w-full"
        />
      ) : (
        <p className="font-medium">{email}</p>
      )}
    </div>

    {/* Mobile */}
    <div>
      <p className="text-sm text-slate-500 mb-2">Mobile Number</p>

      {isEditing ? (
        <input
          type="tel"
          value={tempMobile}
          onChange={(e) => setTempMobile(e.target.value)}
          className="border rounded-lg px-3 py-2 w-full"
        />
      ) : (
        <p className="font-medium">{mobileNo}</p>
      )}
    </div>

    {/* Address */}
    <div>
      <p className="text-sm text-slate-500 mb-2">Address</p>

      {isEditing ? (
        <input
          type="text"
          value={tempAddress}
          onChange={(e) => setTempAddress(e.target.value)}
          className="border rounded-lg px-3 py-2 w-full"
        />
      ) : (
        <p className="font-medium">{address}</p>
      )}
    </div>

    {/* Buttons */}
    <div className="flex gap-3 sm:col-span-2">
      {isEditing ? (
        <>
          <button
            className="bg-blue-600 text-white px-5 py-2 rounded-lg"
            onClick={() => {
              if (
                !tempname.trim() ||
                !tempEmail.trim() ||
                !tempMobile.trim() ||
                !tempAddress.trim()
              ) {
                alert("Please fill all fields");
                return;
              }

              setName(tempname);
              setEmail(tempEmail);
              setMobileNo(tempMobile);
              setAddress(tempAddress);
              updateUser({ name: tempname })

              setIsEditing(false);
            }}
          >
            Save Changes
          </button>

          <button
            className="border px-5 py-2 rounded-lg"
            onClick={() => {
              setTempName(name);
              setTempEmail(email);
              setTempMobile(mobileNo);
              setTempAddress(address);
              setIsEditing(false);
            }}
          >
            Cancel
          </button>
        </>
      ) : (
        <button
          className="bg-blue-600 text-white px-5 py-2 rounded-lg"
          onClick={() => {
            setTempName(name);
            setTempEmail(email);
            setTempMobile(mobileNo);
            setTempAddress(address);
            setIsEditing(true);
          }}
        >
          Edit Profile
        </button>
      )}
    </div>
  </div>
</div>
  </div>
  );
}

    
