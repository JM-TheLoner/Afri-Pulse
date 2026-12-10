import Home from './Components/Home.jsx';
import About from './Components/About.jsx';
import Dash from './Components/Dash.jsx';
import Faq from './Components/Faq.jsx';
import Contact from './Components/Contact.jsx';
import Lost from './Components/Lost.jsx';
import FacilitiesList from './Components/FacilitiesList.jsx';
import Contacted from './Components/Contacted.jsx';
import { Route, Routes } from 'react-router-dom'
import { FaC } from 'react-icons/fa6';

function App() {
  return (
    <div> 
        <Routes>
          <Route exact path="/" element={<Home />}></Route>
          <Route exact path="/about" element={<About/>}></Route>
          <Route exact path='/contact' element={<Contact/>}></Route>
          <Route exact path='/contacted' element={<Contacted/>}></Route>
          <Route exact path='/faq' element={<Faq/>}></Route>
          <Route exact path='/statistics' element={<Dash/>}></Route>
          <Route exact path='/facilities/public' element={<FacilitiesList mode='public'/>}></Route>
          <Route exact path='/admin/facilities' element={<FacilitiesList mode='admin'/>}></Route>
          <Route exact path='/*' element={<Lost/>}></Route>
        </Routes>
    </div>
  );
}

export default App;
