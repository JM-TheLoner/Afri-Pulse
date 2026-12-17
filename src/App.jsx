import Home from './Components/Home.jsx';
import About from './Components/About.jsx';
import AdminDashboard from './Components/AdminDashboard.jsx';
import Faq from './Components/Faq.jsx';
import Contact from './Components/Contact.jsx';
import Lost from './Components/Lost.jsx';
import FacilitiesList from './Components/FacilitiesList.jsx';
import Login from './Components/Login.jsx'
import Register from './Components/Register.jsx'
import ForgotPassword from './Components/ForgotPassword.jsx'
import ResetPassword from './Components/ResetPassword.jsx'
import Bookings from './Components/Bookings.jsx'
import MyAccount from './Components/MyAccount.jsx';
import { Route, Routes } from 'react-router-dom'

function App() {
  return (
    <div> 
        <Routes>
          <Route exact path="/" element={<Home />}></Route>
          <Route exact path="/about" element={<About/>}></Route>
          <Route exact path='/contact' element={<Contact/>}></Route>
          <Route exact path='/faq' element={<Faq/>}></Route>
          <Route exact path='/facilities/public' element={<FacilitiesList mode='public'/>}></Route>
          <Route exact path='/login' element={<Login/>}></Route>
          <Route exact path='/register' element={<Register/>}></Route>
          <Route exact path='/forgot-password' element={<ForgotPassword/>}></Route>
          <Route exact path='/reset-password' element={<ResetPassword/>}></Route>
          <Route exact path='/*' element={<Lost/>}></Route>
          <Route exact path='/account' element={<MyAccount/>}></Route>

          <Route exact path='/admin/dashboard' element={<AdminDashboard/>}></Route>
          <Route exact path='/bookings' element={<Bookings/>}></Route>
          <Route exact path='/admin/facilities' element={<FacilitiesList mode='admin'/>}></Route>
        </Routes>
    </div>
  );
}

export default App;
