export class Queue {
    #tail: QueueElement | null;
    #head: QueueElement | null;
    length = 0;

    constructor() {
        this.#tail = null;
        this.#head = null;
    }

    push(value: any) {
        const element = new QueueElement(null, value);
        if (this.#head) this.#head.next = element;
        if (this.#tail === null) this.#tail = element;
        this.#head = element;
        this.length++;
    }

    shift() {
        const element = this.#tail;
        if (element === null) return;
        this.#tail = element.next;
        if (this.#head === element) this.#head = null;
        this.length--;
        return element.value;
    }

    values() {

        let arr = new Array();
        let element = this.#tail;

        do {

            arr.push(element?.value);
            element = element?.next!;
        }
        while (element != null)

        return arr;
    }
}

export class QueueElement {

    next: QueueElement | null;
    value: any;

    constructor(next: QueueElement | null, value: any) {
        this.next = next;
        this.value = value;
    }

}