import { useParams } from 'react-router-dom';
import Deductions from './logs/Deductions';
import DonationLog from './logs/DonationLog';

function ContactPage() {
    const { type } = useParams();
    if (type == 'team') {
        return <Deductions/>;
    }
    if (type == 'external') {
        return <DonationLog/>;
    }
    return <ContactsListAll/>;
}

export default ContactPage