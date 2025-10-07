import { div } from 'motion/react-client';
import React from 'react'
import {useState} from 'react'
import {FileWarning} from 'lucide-react'



function BMICalculator() {
 const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [bmi, setBmi] = useState(null);
  const [error,setError] = useState("")
  
  const calculate = () => {
    const h = parseFloat(height) / 100;
    const w = parseFloat(weight);

    if(h && w) {
      const bmiValue = (w / (h * h)).toFixed(2);
      setBmi(bmiValue);
      setError("")
    }
  
  if(height ==="" || weight === ""){
   setError("Give Height and Weight")
   return
  }

  };

  function handleWeightChange (e){
setWeight(e.target.value)
if(error){
  setError("")
}
  }

  function handleHeightChange (e){
setHeight(e.target.value)
if(error){
  setError("")
}
  }

  return (
    <div className="max-w-md mx-auto bg-gradient-to-br from-green-500 to-teal-600 p-8 rounded-xl shadow-2xl text-white">
      <input 
      type="number" 
      placeholder="Height (cm)" 
      value={height} 
      onChange={handleHeightChange} 
        className="w-full p-3 rounded-lg mb-3 text-gray-800 font-semibold hover:border-2 border-dotted border-white" />
      <input 
      type="number" 
      placeholder="Weight (kg)" 
      value={weight} 
      onChange={handleWeightChange} 
        className="w-full p-3 rounded-lg mb-4 text-gray-800 font-semibold  hover:border-2 border-dotted border-white" />
      <button onClick={calculate} className="w-full p-3 bg-white text-green-600 rounded-lg font-bold hover:text-white hover:bg-gradient-to-r hover:from-blue-600 hover:to-red-500">Calculate BMI</button>


    {error && (
      <div className='w-full p-3 my-2 flex items-center justify-center text-red-500 bg-white rounded-lg font-bold'>
<span><FileWarning /></span><span>{error}</span>
      </div>
    )}  
      
      {bmi && (
        <div className="mt-6 text-center">
          <div className="text-5xl font-bold">{bmi}</div>
          <div className="text-xl mt-2">Your BMI</div>
          <div className="text-sm mt-2 opacity-90">
            {bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese'}
          </div>
        </div>
      )}
    </div>
  );
}

export default BMICalculator
