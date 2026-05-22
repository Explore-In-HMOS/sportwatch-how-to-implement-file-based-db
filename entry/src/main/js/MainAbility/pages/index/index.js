import { addRecord, getRecords } from '../../common/rdb';
import router from '@ohos.router';

export default {
    data: {
        page: 1,
        hasNextPage: false,
        records: [],
        l: '<',
        r: '>'
    },

    onInit() {
        this.getPage()
    },

    addNew() {
        const now = new Date()
        const t = `${now.getHours()}:${now.getMinutes()}:${now.getSeconds()}`
        const r = {
            time: t
        }

        addRecord(r)
        this.getPage()
    },

    getPage() {
        const res = getRecords(this.page)
        this.records = res[0]
        this.hasNextPage = res[1]
    },

    goPrePage() {
        if (this.page > 1) {
            router.replace({
                uri: 'pages/index/index',
                params: {
                    page: this.page - 1
                }
            })
        }
    },

    goNextPage() {
        if (this.hasNextPage) {
            router.replace({
                uri: 'pages/index/index',
                params: {
                    page: this.page + 1
                }
            })
        }
    }
};
