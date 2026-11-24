import React from "react";
import {
  Building2,
  CreditCard,
  Users,
  Wallet
} from "lucide-react";


const configs = {

  atelier: {
    label: "Ateliers",
    icon: Building2,
    color: "bg-blue-100 text-blue-600"
  },


  subscription: {
    label: "Abonnements",
    icon: CreditCard,
    color: "bg-green-100 text-green-600"
  },


  users: {
    label: "Utilisateurs",
    icon: Users,
    color: "bg-purple-100 text-purple-600"
  },


  money: {
    label: "Revenus",
    icon: Wallet,
    color: "bg-yellow-100 text-yellow-600"
  }

};



const StatCard = ({ title, value, type }) => {


  const config = configs[type] || configs.users;

  const Icon = config.icon;



  return (

    <div className="bg-white rounded-2xl p-6 shadow hover:shadow-xl transition">


      <div className="flex justify-between items-center">


        <div>


          <p className="text-gray-500 text-sm">
            {title}
          </p>


          <h2 className="text-3xl font-bold mt-3 text-gray-800">
            {value}
          </h2>


        </div>



        <div className={`p-4 rounded-xl ${config.color}`}>


          <Icon size={28}/>


        </div>



      </div>



    </div>

  );

};


export default StatCard;