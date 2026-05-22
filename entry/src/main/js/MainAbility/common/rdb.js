import file from '@system.file';

/**
 * @param {Object} record - record
 * */
export function addRecord(record) {
    make()

    const now = Date.now()
    const mName = `${now}.json`

    file.writeText({
        uri: `internal://app/match/${mName}`,
        text: JSON.stringify(record),
        success: () => {
            addFileName(mName)
        },
        fail: (data, code) => {
            console.error(`addRecord - writeText - err ${code} | ${data}`)
        }
    })
}

/**
 * @param {number} page starts from 1
 * @returns {any[]} [records[], bool nextPageExists]
 * */
export function getRecords(page) {
    const names = getFileNames(page)
    let nextPageExists = false
    if (names.length === (10 + 1)) {
        nextPageExists = true
        names.pop()
    }

    const records = []
    for (let index = 0; index < names.length; index++) {
        const name = names[index]
        // read file
        records.push(readRecord(name))
    }

    return [records, nextPageExists]
}

export function deleteRecord(name) {
    let allNames = []

    file.readText({
        uri: 'internal://app/fileNames.txt',
        success: (data) => {
            allNames = data.text.split(',')
            allNames.pop()
        },
        fail: (data, code) => {
            console.error(`deleteRecord - getFileName - err ${code} | ${data}`)
        }
    })

    const index = allNames.indexOf(name)
    if (index !== -1) {
        allNames.splice(index, 1)

        let names = allNames.join(',')
        if (names !== '') {
            names += ','
        }

        file.writeText({
            uri: 'internal://app/fileNames.txt',
            text: names,
            success: () => {
            },
            fail: (data, code) => {
                console.error(`deleteRecord - rewrite - err ${code} | ${data}`)
            }
        })

        file.delete({
            uri: `internal://app/match/${name}`,
            success: () => {
            },
            fail: (data, code) => {
                console.error(`delete file - err ${code} | ${data}`)
            }
        })
    }
}

function readRecord(name) {
    let record = {}

    file.readText({
        uri: `internal://app/match/${name}`,
        success: (data) => {
            record = JSON.parse(data.text)
            record.name = name
        },
        fail: (data, code) => {
            console.error(`readRecord - err ${code} | ${data} | internal://app/match/${name}`)
        }
    })
    return record
}

/**
 * @param {number} page starts from 1
 * @returns {string[]} fileNames
 * */
function getFileNames(page) {
    let allNames = []

    file.readText({
        uri: 'internal://app/fileNames.txt',
        success: (data) => {
            allNames = data.text.split(',')
            allNames.pop()
            allNames = allNames.reverse()
        },
        fail: (data, code) => {
            console.error(`getFileNames - err ${code} | ${data}`)
        }
    })

    const startIndex = (page - 1) * 10
    return allNames.slice(startIndex, startIndex + 10 + 1)
}

function addFileName(name) {
    file.writeText({
        uri: 'internal://app/fileNames.txt',
        text: `${name},`,
        append: true,
        success: () => {
        },
        fail: (data, code) => {
            console.error(`addFileName - err ${code} | ${data}`)
        }
    })
}

function make() {
    file.mkdir({
        uri: 'internal://app/match/',
        success: () => {
        },
        fail: (data, code) => {
            console.error(`mkdir - err ${code} | ${data}`)
        }
    })
}