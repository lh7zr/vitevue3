
import { ref, reactive } from "vue"
function Test() {
    const num1=ref(1);
    const arr = reactive([1, 2, 3]);
    return <div>{num1.value}</div>
}
export  default Test;
