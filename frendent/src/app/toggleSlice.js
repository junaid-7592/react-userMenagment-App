// import createSlice from "@reduxjs/toolkit"

// const toggleSlice=createSlice({
//     name:"toggleChedk",
//     intialState:{state:false},

//     reducers:{
//         ternOn:(state)=>{
//             state=true
//         },
//         ternOf:(state)=>{
//             state=false
//         }, 
//         toogle:(state,action)=>{
//             state=action.payload
//         }
       
//     }
// })

// export const{ternOn,ternOf}=toggleSlice.actions
// export default toggleSlice.reducer




// .............................import { createSlice } from "@reduxjs/toolkit";



// this code get  from  reiviewerside  for impliment togle using slice


// const initialState = {
//   isOn: false
// };

// const toggleSlice = createSlice({
//   name: "toggle",
//   initialState,
//   reducers: {
//     turnOn: (state) => {
//       state.isOn = true;
//     },
//     turnOff: (state) => {
//       state.isOn = false;
//     },
//     toggle: (state) => {
//       state.isOn = !state.isOn;
//     }
//   }
// });

// export const { turnOn, turnOff, toggle } = toggleSlice.actions;
// export default toggleSlice.reducer;