import React, { useState } from 'react'
import { StyleSheet, Text, View, TextInput, Platform, FlatList, Pressable, Image } from 'react-native'
import DateTimePicker from '@react-native-community/datetimepicker'
import * as ImagePicker from 'expo-image-picker' // *은 모든 기능 (카메라, 갤러리)

const App = () => {

  const [text, setText] = useState('')      // input으로 받은 문자
  const [todos, setTodos] = useState([])    // list들 배열에 넣기
  const [date, setDate] = useState(new Date())  // 날짜
  const [showPicker, setShowPicker] = useState(false) // 날짜 보여줄 지
  const [photo, setPhoto] = useState(null)  // 사진 찍은 거 넣을 곳

  // 날짜 형식
  const formatDate = (d) => {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }

  // 날짜 바꾸면 바뀌는 함수
  const changeDate = (e, chDate) => {
    if (Platform.OS === 'android' && Platform.OS === 'ios') {
      setShowPicker(false)
    }

    if (chDate) {
      setDate(chDate)
    }
  }

  // list 추가
  const addTodo = () => {
    if (!text.trim()) return

    const newTodo = {
      id: Date.now().toString(),
      title: text.trim(),
      date: formatDate(date),
      photos: photo
    }
    setTodos([newTodo, ...todos])
    setText('')
    setPhoto(null)
  }

  const removeTodo = (id) => {
    setTodos(todos.filter((item) => item.id !== id))
  }

  // 카메라 가져오기
  const getPhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync() // status ::  허용: granted  |  거부: denied   (카메라로 찍은 걸 나한테 보내주는 역할)
    if (status !== 'granted') {
      alert('카메라 권한이 필요합니다')
      return
    }
    const result = await ImagePicker.launchCameraAsync({  // 실행
      allowsEditing: true,
      quality: 0.8,
      // mediaTypes : ImagePicker.MediaTypeOption.Vidoes/All/Images (영상, 영상/이미지 다 갖고오기 이미지는 기본 디폴트)
    })
    // result ==> cancled: false, assets: [ { uri: - , width: - , height: - , type: 'image/video' } ]  (배열의 객체형태)

    if (result.canceled) return  // cancled가 true면 취소를 누른 거

    const uri = result.assets[0].uri
    setPhoto(uri)
  }

  // 갤러리
  const getGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (status !== 'granted') {
      alert('갤러리 권한을 설정해 주세요')
      return
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      quality: 0.8
    })
    if (result.canceled) return
    const uri = result.assets[0].uri
    setPhoto(uri)
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Todo List</Text>
      <View style={styles.inputR}>
        <TextInput style={styles.in} placeholder='할 일 입력' value={text} onChangeText={setText} />
        <Pressable style={styles.indate} onPress={() => setShowPicker(true)}>
          <Text>{formatDate(date)}</Text>
        </Pressable>
        <Pressable style={styles.addBtn} onPress={addTodo}><Text>추가</Text></Pressable>
      </View>
      <View style={styles.imageRow}>
        <View style={styles.imgBox}>
          {
            photo && (
              <Image source={{ uri: photo }} style={styles.img} />
            )
          }
        </View>
        <View style={styles.photosCon} >
          <Pressable onPress={getPhoto}><Text style={styles.photoText}>사진 찍기</Text></Pressable>
          <Pressable onPress={getGallery}><Text style={styles.photoText}>갤러리</Text></Pressable>
        </View>
      </View>

      {
        showPicker && (
          <DateTimePicker
            value={date} mode='date' display={Platform.OS === 'ios' ? 'spinner' : 'default'} onChange={changeDate} style={styles.datePicker}
          />
        )
      }
      <FlatList style={styles.list} data={todos}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text>할 일이 없어요</Text>            // 자료가 하나도 없으면 
        }
        renderItem={({ item, idx }) => (
          <Pressable style={styles.listBox} onLongPress={() => removeTodo(item.id)}>
            <View>
              <Image source={{ uri: item.photos }} style={{
                width: '100%',
                height: '100%'
              }} />
            </View>
            <View style={styles.contentBox}>
              <Text style={styles.content}>{item.title}</Text>
              <Text style={styles.date}>{item.date}</Text>
            </View>
            <Text style={styles.delBtn}> 길게 눌러서 삭제 </Text>
          </Pressable>
        )}
      />


    </View >
  )
}

const styles = StyleSheet.create({
  container: {
    marginTop: 70,
    paddingLeft: 10,
    paddingRight: 10,
  },
  imgBox: {
    width: 100,
    height: 60,
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
  },
  img: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  title: {
    fontSize: 30,
  },
  inputR: {
    marginTop: 20,
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  in: {
    width: 200,
    borderWidth: 1,
    borderColor: 'pink',
    padding: 12,
    borderRadius: 10,
  },
  addBtn: {
    backgroundColor: 'pink',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 10,
    height: 300,
  },
  listBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  contentBox: {
    flexDirection: 'row',
    gap: 10,
  },
  content: {
    marginLeft: 10,
    alignItems: 'center',
    fontSize: 20,
  },
  delBtn: {
    backgroundColor: 'tomato',
    color: 'white',
    borderRadius: 5,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  datePicker: {
    borderWidth: 1,
    borderColor: '#CCC',
    borderRadius: 10,
    marginBottom: 20,
  },
  indate: {
    width: 100,
    borderWidth: 1,
    borderColor: 'pink',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photosCon: {
    flexDirection: 'row',
    gap: 10,
  },
  imageRow: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 20,
  },
  photoText: {
    fontSize: 20,
    backgroundColor: '#f58aa1ff',
    width: 100,
    height: 60,
    borderRadius: 8,
    color: 'white',
    textAlign: 'center',
    lineHeight: 60,
  }
})

export default App