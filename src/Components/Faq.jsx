import Header from './Layout/Header'
import Footer from './Layout/Footer'
import Reveal from './Effects/Reveal'
import ReverseReveal from './Effects/ReverseReveal'
import { useState, useRef, useLayoutEffect } from 'react'
import { Link } from 'react-router-dom'
import { FaChevronDown } from 'react-icons/fa6'
import { FaRegCircle } from "react-icons/fa";
import '../Stylesheets/Faq.css'

// Section names for the selector (the questions live in their own lists below)
const sections = [
  { id: 'understanding', name: 'Understanding Blood' },
  { id: 'donating', name: 'Donating Blood' },
  { id: 'preparing', name: 'Donation Preparation' },
  { id: 'finding', name: 'Finding Blood' },
  { id: 'safety', name: 'Safety & Transfusion' },
]

// Understanding Blood
const understandingBlood = [
  {
    id: 'understanding1',
    question: 'What are the different blood groups?',
    answer:
      'There are four main blood groups: A, B, AB and O. They are decided by markers called antigens on the surface of red blood cells. Each group is also either Rh positive or Rh negative, which gives eight common blood types: A+, A-, B+, B-, AB+, AB-, O+ and O-. Your blood group is inherited from your parents and does not change, and a doctor or donation centre can confirm yours with a simple test.',
  },
  {
    id: 'understanding2',
    question: 'What is the difference between positive and negative blood types?',
    answer:
      'The plus or minus sign shows whether your red blood cells carry a protein called the Rh factor. Positive means the Rh factor is present and negative means it is absent. This matters for transfusion, because Rh-negative patients should receive Rh-negative blood, while Rh-positive patients can receive either. It also matters during pregnancy, so ask a doctor what your Rh type means for you.',
  },
  {
    id: 'understanding3',
    question: 'What are the different components of blood?',
    answer:
      'Blood has four main parts. Red cells carry oxygen around the body, white cells fight infection, platelets help blood to clot, and plasma is the liquid that carries everything else. Donated blood can be given whole or separated into these parts, so one donation can help more than one patient. A doctor decides which part a patient needs.',
  },
  {
    id: 'understanding4',
    question: 'Why are some blood groups harder to find than others?',
    answer:
      'Some groups are simply less common, and AB negative is one of the rarest. O negative is in high demand because it can be given to almost anyone in an emergency, so hospitals use it quickly. How common each group is also differs from one population to another. Donated blood does not last long, so a steady supply from regular donors matters for every group. Ask your donation centre which groups are needed most.',
  },
  {
    id: 'understanding5',
    question: 'What makes someone a universal donor or recipient?',
    answer:
      'A universal red cell donor has O negative blood, which has no A, B or Rh markers, so it can be given to patients of any group in an emergency. A universal recipient has AB positive blood and can receive red cells from any group. For plasma it is the other way round, and AB donors are the universal plasma donors. Hospitals still match blood carefully, so a doctor always decides what is safe.',
  },
  {
    id: 'understanding6',
    question: 'Which blood groups can donate to and receive blood from other groups?',
    answer:
      'For red cells, O- can give to everyone, O+ to all positive types, A- to A and AB, A+ to A+ and AB+, B- to B and AB, B+ to B+ and AB+, AB- to AB+ and AB-, and AB+ only to AB+. Going the other way, AB+ can receive from every group, while O- can only receive from O-. Plasma follows the reverse pattern, so these rules are for red cells only. A hospital always tests the donor and patient blood before a transfusion, so follow your doctor’s advice.',
  },
]

// Donating Blood
const donatingBlood = [
  {
    id: 'donating1',
    question: 'Who can donate blood?',
    answer:
      'Most people in good health can donate. You usually need to be between 18 and 65 years old and weigh at least 50 kg. You should feel well on the day and pass the health check and the haemoglobin test at the centre. The donation centre makes the final decision, so ask them if you are unsure.',
  },
  {
    id: 'donating2',
    question: 'What are the requirements for donating blood?',
    answer:
      'You need to be aged 18 to 65, weigh at least 50 kg and be in good health. The centre also tests your haemoglobin on the day, and the WHO minimums are 12.0 g/dl for women and 13.0 g/dl for men. You will answer some questions about your health and recent history, and it is important to answer honestly. Rules can differ slightly between centres, so confirm with the donation professional.',
  },
  {
    id: 'donating3',
    question: 'How often can someone donate blood?',
    answer:
      'Men can usually donate every 3 months (12 weeks) and women every 4 months (16 weeks). This gives the body enough time to rebuild its red cells and iron stores. If you have donated somewhere else recently, tell the staff. The donation centre will confirm when you can donate again.',
  },
  {
    id: 'donating4',
    question: 'Does donating blood have any side effects?',
    answer:
      'Most people feel fine after donating. Some feel light-headed, dizzy or tired, and a small bruise or soreness around the needle spot is common. Rarely, a person may faint, which is why you rest and have a drink afterwards. If you feel unwell for longer than expected, contact the centre or a doctor.',
  },
  {
    id: 'donating5',
    question: 'How much blood is collected during a donation?',
    answer:
      'About 450 ml of blood is collected, which is roughly one pint and less than a tenth of the blood in an adult body. The blood itself usually takes around 10 minutes to collect. The whole visit, including registration and health checks, often takes 30 to 45 minutes. Small samples are also taken for testing, and the centre follows its own guidelines on the exact amount.',
  },
  {
    id: 'donating6',
    question: 'Can I donate blood if I have a medical condition or take medication?',
    answer:
      'It depends on the condition and the medicine, so there is no single answer for everyone. Always be open about your health during the check at the donation centre. Some medical conditions and medications may make someone ineligible to donate blood. If you have an existing medical condition or take medication, consult your physician or a qualified blood donation professional before donating.',
  },
]

// Preparing for Blood Donation
const preparingToDonate = [
  {
    id: 'preparing1',
    question: 'What should I do before donating blood?',
    answer:
      'Get a good night’s sleep and drink plenty of water on the day. Eat a healthy meal beforehand, with iron-rich foods such as beans, meat, fish or leafy greens. Wear a top with sleeves that roll up easily and bring any identification the centre asks for. If you feel unwell on the day, tell the staff and ask a doctor if you are unsure.',
  },
  {
    id: 'preparing2',
    question: 'What can I eat before and after donating blood?',
    answer:
      'Before donating, choose a balanced meal that is not too fatty, with foods rich in iron and protein such as beans, eggs, fish, lean meat and leafy greens. Fruit with vitamin C can also help the body use iron. After donating, have a snack and a drink, then keep eating iron-rich and protein-rich foods over the next few days to help your body replace the blood. If you have a health condition or special diet, check with a doctor or nutritionist.',
  },
  {
    id: 'preparing3',
    question: 'What should I avoid before donating blood?',
    answer:
      'Avoid fatty foods, alcohol and too much caffeine before donating, because they can affect how you feel or dry you out. Do not skip meals and avoid hard exercise just before your appointment. Do not donate if you have a fever, a cold or feel unwell. Tell the staff about any medicines you are taking, and ask a doctor if you are unsure.',
  },
  {
    id: 'preparing4',
    question: 'What should I do after donating blood?',
    answer:
      'Rest for 10 to 15 minutes and have a drink and a snack before you leave. Drink extra fluids for the rest of the day and keep the bandage on for several hours. Avoid heavy lifting and hard exercise for the rest of the day, and sit or lie down if you feel dizzy. If you still feel unwell afterwards, contact the centre or a doctor.',
  },
  {
    id: 'preparing5',
    question: 'How long does it take for the body to replace donated blood?',
    answer:
      'The liquid part of the blood, called plasma, is replaced within about a day. Platelets recover within a few days to a week, while red cells take around 4 to 6 weeks. This is why there is a gap between donations. Eating foods rich in iron and protein and drinking enough water helps, and a doctor can advise you if you stay tired.',
  },
]

// Finding & Receiving Blood
const findingBlood = [
  {
    id: 'finding1',
    question: 'How do I find blood for someone in need?',
    answer:
      'You can request blood here on AfriPulse by searching for a facility in your state and city and making a request. You can also go to any facility that gives blood and find out from them directly. Availability can change quickly, so confirm with the facility before you travel. In an emergency, go to the nearest hospital, which can guide you on what to do next.',
  },
  {
    id: 'finding2',
    question: 'What information do I need when requesting blood?',
    answer:
      'You will need the patient’s blood group and Rh factor, for example A positive or O negative. It also helps to know which part of the blood is needed, such as whole blood, red cells, platelets or plasma. Have the patient’s details and the state and city of the facility ready too. The patient’s doctor or the hospital can tell you exactly what is required.',
  },
  {
    id: 'finding3',
    question: 'What happens when the required blood type is unavailable?',
    answer:
      'You will have to wait until the blood becomes available. Blood that does not match the patient must never be used, because it can cause a serious and dangerous reaction. While you wait, you can check other approved facilities near you, and the staff or the doctor can tell you what options the hospital has. Always follow the advice of the doctor looking after the patient.',
  },
  {
    id: 'finding4',
    question: 'Can family members donate blood for a patient?',
    answer:
      'Depending on the facility, family members can donate if they are a match for the patient. They must also pass the same health checks and eligibility rules as any other donor. Each facility has its own policy, so ask them first. Blood should never be bought or sold, and you should only use a recognised facility.',
  },
]

// Blood Safety & Transfusion
const bloodSafety = [
  {
    id: 'safety1',
    question: 'How is donated blood tested before transfusion?',
    answer:
      'After a donation, the blood is tested to find its blood group and Rh type. It is also screened for infections, and only blood that passes every test is released for use. Before a transfusion, the hospital matches the patient’s blood with the donor blood to make sure they are compatible. The facility or your doctor can explain the tests they carry out.',
  },
  {
    id: 'safety2',
    question: 'Is donated blood screened for infections?',
    answer:
      'Yes. The World Health Organization says all donated blood should be screened for HIV, hepatitis B, hepatitis C and syphilis. Depending on the country, other infections may also be tested for. Blood that tests positive is not used, and the donor is told. Ask the facility which tests it carries out if you want to know more.',
  },
  {
    id: 'safety3',
    question: 'Is receiving a blood transfusion safe?',
    answer:
      'A blood transfusion is a common and life-saving treatment, and it is generally safe when the blood is screened and matched to the patient. Most reactions are mild, such as a fever, chills or itching, and the medical team watches the patient closely and can treat them. Serious problems are rare. Your doctor can explain the benefits and risks for your own situation.',
  },
  {
    id: 'safety4',
    question: 'How long can donated blood be stored?',
    answer:
      'It depends on the part of the blood. Red cells can be kept refrigerated for up to 42 days, while platelets last only about 5 to 7 days. Plasma can be frozen and kept for up to a year. Whole blood keeps for around 3 to 5 weeks, depending on the preservative used. Because blood does not last long, regular donors are always needed.',
  },
]

// Which list belongs to which section (the keys match the ids in sections)
const questionLists = {
  understanding: understandingBlood,
  donating: donatingBlood,
  preparing: preparingToDonate,
  finding: findingBlood,
  safety: bloodSafety,
}

// One question row: the question, an arrow, and the answer when open
const FaqItem = ({ question, answer, isOpen, onToggle }) => {
  return (
    <div className={isOpen ? 'faqItem faqItemOpen' : 'faqItem'}>
      <button className='faqQuestion' type='button' onClick={onToggle} aria-expanded={isOpen}>
        <span className='faqQuestionText'>{question}</span>
        <FaChevronDown className={isOpen ? 'faqArrow faqArrowOpen' : 'faqArrow'} />
      </button>
      <div className='faqAnswerWrap'>
        <div className='faqAnswerInner'>
          <p className='faqAnswer' aria-hidden={!isOpen}>{answer}</p>
        </div>
      </div>
    </div>
  )
}

const Faq = () => {
  
  const [activeSectionId, setActiveSectionId] = useState(sections[0].id)
  const [openQuestionId, setOpenQuestionId] = useState(questionLists[sections[0].id][0].id)

  // The list's real height, so the box around it can slide between sizes
  const listRef = useRef(null)
  const [listHeight, setListHeight] = useState('auto')

  useLayoutEffect(() => {
    const list = listRef.current
    const observer = new ResizeObserver(() => setListHeight(list.offsetHeight))
    observer.observe(list)
    return () => observer.disconnect()
  }, [])

  const activeSection = sections.find((section) => section.id === activeSectionId)
  const activeQuestions = questionLists[activeSectionId]

  // Picking a section opens its first question
  const chooseSection = (id) => {
    setActiveSectionId(id)
    setOpenQuestionId(questionLists[id][0].id)
  }

  // Only one question is open at a time (click the open one to close it)
  const toggleQuestion = (id) => {
    setOpenQuestionId(openQuestionId === id ? '' : id)
  }

  return (
    <div className='Faq'>
      <Header/>
      <div className='faqLayout'>
        {/* Left side: title, section selector, contact link, image */}
        <Reveal className='faqLeft'>
          <h1 className='faqTitle'>Frequently Asked Questions</h1>

          <div className='faqSections'>
            {sections.map((section) => (
              <button
                key={section.id}
                type='button'
                className={section.id === activeSectionId ? 'faqSectionBtn faqSectionBtnActive' : 'faqSectionBtn'}
                onClick={() => chooseSection(section.id)}
              >
                <FaRegCircle className={section.id === activeSectionId ? 'faqCircleNotch activeNotch' : 'faqCircleNotch'}/>
                {section.name}
              </button>
            ))}
          </div>

          <p className='faqMore'>
            Still have questions? <Link className='faqMoreLink' to='/contact'>Ask us personally</Link>
          </p>

          {/* <div className='faqImageBox'>
            <img className='faqImage' src='' alt='' />
          </div> */}
        </Reveal>

        {/* Right side: chosen section name and its questions */}
        <ReverseReveal className='faqRight'>
          <h2 className='faqSectionName'>
            {activeSection.name}
            <span key={activeSection.id} className='faqSectionNameBorder'></span>
          </h2>
          <div className='faqListBox' style={{ height: listHeight }}>
            <div className='faqList' ref={listRef}>
              {activeQuestions.map((item) => (
                <FaqItem
                  key={item.id}
                  question={item.question}
                  answer={item.answer}
                  isOpen={openQuestionId === item.id}
                  onToggle={() => toggleQuestion(item.id)}
                />
              ))}
            </div>
          </div>
        </ReverseReveal>
      </div>
      <Footer/>
    </div>
  )
}

export default Faq